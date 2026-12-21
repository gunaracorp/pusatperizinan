#!/usr/bin/env bash
# Task 112 — uji kontrak endpoint MCP (/mcp) + artefak agent-facing, HTTP nyata.
set -u
BASE="http://127.0.0.1:3100"
pass=0; fail=0
check() { # name expected_substring actual
  local name="$1" expect="$2" actual="$3"
  if printf '%s' "$actual" | grep -qF -- "$expect"; then
    pass=$((pass+1)); echo "PASS  $name"
  else
    fail=$((fail+1)); echo "FAIL  $name — got: $(printf '%s' "$actual" | head -c 220)"
  fi
}

# 1. initialize (negosiasi versi didukung)
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"qa","version":"0"}}}')
check "initialize 2025-06-18 + serverInfo" '"serverInfo":{"name":"pusatperizinan.com","title":"PusatPerizinan.com — Perizinan, Pajak & Penempatan PMI","version":"1.79.0"}' "$R"
check "initialize capabilities.tools" '"tools":{"listChanged":false}' "$R"

# 2. fallback versi tak dikenal → versi terbaru
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"initialize","params":{"protocolVersion":"1999-01-01"}}')
check "negosiasi fallback → 2025-06-18" '"protocolVersion":"2025-06-18"' "$R"

# 3. tools/list → 6 tool dgn inputSchema
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":3,"method":"tools/list"}')
check "tools/list 6 nama" '"get_frequently_asked_questions"' "$R"
N=$(printf '%s' "$R" | grep -o '"name":' | wc -l)
check "tools/list count>=6" "yes" "$([ "$N" -ge 6 ] && echo yes || echo no)"

# 4. tools/call list_services (36 layanan, harga server-truth)
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"list_services"}}')
check "tools/call list_services structuredContent" '"structuredContent"' "$R"
check "list_services count 36" '"count":36' "$R"

# 5. tools/call get_service_details id=nib
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"get_service_details","arguments":{"id":"nib"}}}')
check "get_service_details nib isError false" '"isError":false' "$R"

# 6. tools/call id tak dikenal → isError true
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":6,"method":"tools/call","params":{"name":"get_service_details","arguments":{"id":"tidak-ada"}}}')
check "tool error → isError:true" '"isError":true' "$R"

# 7. tools/call tool tak dikenal → -32602
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"hack_the_db"}}')
check "tool tak dikenal -32602" '-32602' "$R"

# 8. method tak dikenal → -32601
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":8,"method":"resources/list"}')
check "method tak dikenal -32601" '-32601' "$R"

# 9. batch ditolak -32600
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '[{"jsonrpc":"2.0","id":9,"method":"ping"},{"jsonrpc":"2.0","id":10,"method":"ping"}]')
check "batch -32600" 'Batch JSON-RPC tidak didukung' "$R"

# 10. JSON rusak → -32700 + HTTP 400
CODE=$(curl -s -m 10 -o /tmp/r10.json -w '%{http_code}' -X POST "$BASE/mcp" -H 'Content-Type: application/json' -d '{oops')
check "parse error -32700" '-32700' "$(cat /tmp/r10.json)"
check "parse error HTTP 400" "400" "$CODE"

# 11. content-type salah → 415
CODE=$(curl -s -m 10 -o /dev/null -w '%{http_code}' -X POST "$BASE/mcp" -H 'Content-Type: text/plain' -d 'ping')
check "415 content-type salah" "415" "$CODE"

# 12. notifikasi → 202 kosong
CODE=$(curl -s -m 10 -o /dev/null -w '%{http_code}' -X POST "$BASE/mcp" -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","method":"notifications/initialized"}')
check "notifikasi 202" "202" "$CODE"

# 13. GET/DELETE → 405, OPTIONS → 204
check "GET 405" "405" "$(curl -s -m 10 -o /dev/null -w '%{http_code}' "$BASE/mcp")"
check "DELETE 405" "405" "$(curl -s -m 10 -o /dev/null -w '%{http_code}' -X DELETE "$BASE/mcp")"
check "OPTIONS 204" "204" "$(curl -s -m 10 -o /dev/null -w '%{http_code}' -X OPTIONS "$BASE/mcp")"
check "CORS allow origin" "*" "$(curl -s -m 10 -D - -o /dev/null -X OPTIONS "$BASE/mcp" | grep -i access-control-allow-origin)"

# 14. ping
R=$(curl -s -m 10 -X POST "$BASE/mcp" -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":11,"method":"ping"}')
check "ping {}" '"result":{}' "$R"

# 15. artefak statis agent-facing
CARD=$(curl -s -m 10 "$BASE/.well-known/mcp/server-card.json")
check "server-card endpoint remotes" '"url": "https://pusatperizinan.com/mcp"' "$CARD"
check "server-card name reverse-DNS" '"name": "com.pusatperizinan/mcp"' "$CARD"
SITEMAP=$(curl -s -m 10 "$BASE/sitemap.xml")
check "sitemap index lastmod" '<lastmod>' "$SITEMAP"
N=$(printf '%s' "$SITEMAP" | grep -c '<lastmod>')
echo "INFO  seksi ber-lastmod: $N"
check "sitemap index lastmod>=10 seksi" "yes" "$([ "$N" -ge 10 ] && echo yes || echo no)"
HOME_MD=$(curl -s -m 10 "$BASE/" -H 'Accept: text/markdown')
check "markdown negotiation tetap hidup" "# PusatPerizinan" "$HOME_MD"
LLMS=$(curl -s -m 10 "$BASE/llms.txt")
check "llms.txt endpoint mesin" '# Endpoint mesin' "$LLMS"
AIC=$(curl -s -m 10 "$BASE/.well-known/ai-catalog.json")
check "ai-catalog entri mcp-server" 'urn:air:pusatperizinan.com:mcp-server' "$AIC"
# beranda 1 MB — uji via file, bukan variabel shell
curl -s -m 15 "$BASE/" -o /tmp/pp-home.html
check "beranda sameAs instagram" 'instagram.com/pusatperizinan' "$(rg -o 'instagram.com/pusatperizinan' /tmp/pp-home.html | head -1)"
check "beranda sameAs github" 'github.com/gunaracorp' "$(rg -o 'github.com/gunaracorp' /tmp/pp-home.html | head -1)"
check "beranda contactPoint" '"contactType":"customer service"' "$(rg -o '"contactType":"customer service"' /tmp/pp-home.html | head -1)"
check "beranda @type array" '"@type":["ProfessionalService","LocalBusiness","Organization"]' "$(rg -o '"@type":\["ProfessionalService","LocalBusiness","Organization"\]' /tmp/pp-home.html | head -1)"
check "beranda css eksternal (bukan inline besar)" 'rel="stylesheet"' "$(rg -o 'rel="stylesheet"' /tmp/pp-home.html | head -1)"
N=$(rg -c '<style' /tmp/pp-home.html || echo 0)
echo "INFO  blok <style> di beranda: $N"
check "nol <style> besar (semua css eksternal)" "yes" "$([ "$N" -le 2 ] && echo yes || echo no)"

echo "-----------------------------"
echo "TOTAL: $pass PASS / $fail FAIL"
exit $([ "$fail" -eq 0 ] && echo 0 || echo 1)
