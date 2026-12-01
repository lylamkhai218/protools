import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const service = readFileSync(new URL('../public/office/production_service.php', import.meta.url), 'utf8');
const router = readFileSync(new URL('../public/office/production_http.php', import.meta.url), 'utf8');
const page = readFileSync(new URL('../public/office/production_page.php', import.meta.url), 'utf8');
const workbench = readFileSync(new URL('../public/office/production-workbench.js', import.meta.url), 'utf8');

assert.match(service, /public function stockSearch\(\$query\)/, 'stock lookup is in the domain service');
assert.match(service, /\$this->allow\(array\('WAREHOUSE'\)\)/, 'stock lookup is restricted to warehouse and Admin');
assert.match(service, /s\.qty_on_hand\s*>\s*s\.qty_reserved/, 'unavailable stock is excluded from search');
assert.match(service, /LIMIT 50/, 'search response is bounded');
assert.match(service, /LIKE \? ESCAPE '!'/, 'wildcard characters are escaped as literals');
assert.match(router, /production_stock_search.*stockSearch/, 'HTTP route delegates to the guarded service');
assert.match(page, /id="stock-search"[^>]*aria-describedby="stock-search-results"/, 'search input has accessible instructions');
assert.match(workbench, /setTimeout\(\(\)=>\{if\(request===stockSearchRequest\)searchStocks\(query\);\},300\)/, 'search is debounced and stale requests are ignored');
assert.match(workbench, /result\.stocks\.forEach\(item=>stock\.append\(option\(/, 'results are inserted as text options');
assert.match(workbench, /stock\.disabled=true;stock\.replaceChildren\(option\('',\s*'Đang tìm nguồn tồn\.\.\.'\)\)/, 'pending search disables the previous source');
assert.match(workbench, /parent\.value='';parent\.dataset\.autoSuggestedId='';/, 'new results clear the prior remnant link');
assert.match(workbench, /stock\.disabled=false;/, 'source becomes selectable only after search or list restore');

console.log('PASS 12 stock search contract assertions');
