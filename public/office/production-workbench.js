(() => {
  let state, scan = null, before = 0, wipBefore = 0, bestFitRequest = 0, stockSearchTimer = 0, stockSearchRequest = 0;
  let replayResolution = null, replayInFlight = false;
  const createScanState = (result,code,drawing,requestStartedAt=performance.now(),now=performance.now()) => {
    const expiresAt=Number(result?.expires_at),serverNow=Number(result?.server_now),remaining=Number(result?.expires_in),expires=requestStartedAt+remaining*1000;
    if(typeof result?.scan_token!=='string'||!result.scan_token||!Number.isSafeInteger(expiresAt)||!Number.isSafeInteger(serverNow)||!Number.isSafeInteger(remaining)||remaining<=0||expiresAt-serverNow!==remaining||!Number.isFinite(requestStartedAt)||!Number.isFinite(now)||now>=expires)throw new Error('Phiên quét đã hết hạn hoặc phản hồi thiếu thời hạn. Quét lại tem.');
    return {token:result.scan_token,code,drawing,expires};
  };
  const scanMatches = (candidate,p,now=performance.now()) => !!candidate&&candidate.code===p.tool_code&&candidate.drawing===p.drawing_code.trim()&&now<candidate.expires;
  const notice = (message, error = false) => { const n = document.getElementById('notice'); n.textContent = message; n.className = error ? 'error' : 'success'; };
  const recovery = window.TTVinaProductionRecovery;
  const retryPendingButton = document.getElementById('retry-pending-write');
  const setConnectionState = (status, message) => {
    const node=document.getElementById('connection-state');
    if(!node)return;
    node.dataset.state=status;
    node.textContent=message;
    node.hidden=!message;
  };
  const updateRetryPendingButton = () => {
    if(!retryPendingButton)return;
    const replayable=!!recovery?.getReplay()&&typeof replayResolution==='function';
    retryPendingButton.hidden=!replayable;
    retryPendingButton.disabled=replayInFlight||!replayable;
  };
  const clearWriteRecovery = key => {
    recovery?.clear(key);
    replayResolution=null;
    updateRetryPendingButton();
  };
  const retainUncertainWrite = async(action,payload,parameters,onReplayResolved) => {
    if(typeof onReplayResolved!=='function'||!recovery?.retainReplay)return;
    try{
      await recovery.retainReplay(action,payload,state&&state.user_id,parameters);
      replayResolution=onReplayResolved;
    }catch(_){replayResolution=null;}
    updateRetryPendingButton();
  };
  const pendingMessage = persisted => {
    const replayable=!!recovery?.getReplay()&&typeof replayResolution==='function';
    if(replayable)return 'Kết quả chưa được xác nhận. Payload gốc chỉ còn trong bộ nhớ tab; không tải lại hoặc đóng tab. Chỉ bấm “Gửi lại đúng yêu cầu đang chờ” để dùng cùng Idempotency-Key.';
    if(persisted)return 'Kết quả chưa được xác nhận. Marker không chứa payload. Nếu tải lại trang hoặc request có ảnh quét, dừng thao tác và nhờ quản lý đối chiếu trước khi tiếp tục.';
    return 'Kết quả chưa được xác nhận. Marker và payload không được lưu bền; giữ tab/form hiện tại, không tạo thao tác khác và nhờ quản lý đối chiếu nếu không thể gửi lại đúng nội dung.';
  };
  const syncConnectionState = () => {
    updateRetryPendingButton();
    const pendingWrite=recovery?.getPending();
    if(pendingWrite){setConnectionState('uncertain',pendingMessage(pendingWrite.persisted));return;}
    if(typeof navigator!=='undefined'&&!navigator.onLine){setConnectionState('offline','Đang ngoại tuyến. Thao tác ghi sẽ không được gửi; khôi phục mạng rồi tải lại dữ liệu trước khi tiếp tục.');return;}
    setConnectionState('','');
  };
  syncConnectionState();
  window.addEventListener('offline',()=>{
    const pendingWrite=recovery?.getPending();
    setConnectionState(pendingWrite?'uncertain':'offline',pendingWrite?pendingMessage(pendingWrite.persisted):'Đang ngoại tuyến. Thao tác ghi sẽ không được gửi; khôi phục mạng rồi tải lại dữ liệu trước khi tiếp tục.');
  });
  window.addEventListener('online',()=>{
    const pendingWrite=recovery?.getPending();
    setConnectionState(pendingWrite?'uncertain':'restored',pendingWrite?pendingMessage(pendingWrite.persisted):'Mạng đã kết nối lại. Dữ liệu chưa tự làm mới; bấm “Tải lại” trước khi tiếp tục.');
  });
  window.addEventListener('production-scan-error',event=>notice(event.detail,true));
  async function api(action, payload, parameters = {}, onReplayResolved = null) {
    const isWrite=payload!==undefined;
    if(isWrite&&typeof navigator!=='undefined'&&!navigator.onLine){
      setConnectionState('offline','Đang ngoại tuyến. Không gửi thao tác ghi. Khôi phục mạng rồi tải lại dữ liệu trước khi thử tiếp.');
      throw new Error('Thiết bị đang ngoại tuyến; thao tác chưa được gửi.');
    }
    let prepared=null;
    if(isWrite){
      if(!recovery)throw new Error('Bộ phục hồi yêu cầu chưa sẵn sàng. Tải lại trang trước khi gửi thao tác ghi.');
      if(recovery.getReplay()&&!onReplayResolved)throw new Error('Đang có request ảnh quét chưa xác nhận. Dùng nút gửi lại đúng yêu cầu đang chờ trước khi tiếp tục.');
      try{prepared=await recovery.prepare(action,payload,state&&state.user_id);}
      catch(error){if(error.code==='UNRESOLVED_WRITE')syncConnectionState();throw error;}
      setConnectionState('sending','Đang gửi thao tác. Chờ xác nhận trước khi gửi thao tác khác.');
    }
    let response;
    try{
      response=await fetch(`/office/api.php?${new URLSearchParams({action,...parameters})}`,isWrite?{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':prepared.key},body:JSON.stringify(payload)}:{});
    }catch(error){
      if(isWrite){await retainUncertainWrite(action,payload,parameters,onReplayResolved);setConnectionState('uncertain',pendingMessage(prepared.persisted));}
      else setConnectionState(typeof navigator!=='undefined'&&!navigator.onLine?'offline':'error','Không nhận được dữ liệu từ máy chủ. Kiểm tra kết nối rồi bấm “Tải lại”.');
      throw new Error(isWrite?'Không nhận được xác nhận từ máy chủ. Giữ nguyên dữ liệu và dùng đúng thao tác đó để thử lại an toàn.':(error.message||'Không tải được dữ liệu.'));
    }
    const decoded=await recovery.decodeResponse(response);
    if(decoded.kind==='session'){
      if(isWrite)clearWriteRecovery(prepared.key);
      setConnectionState('session','Phiên làm việc đã hết hạn. Đang chuyển về đăng nhập.');
      await TTVinaScanner.stop();location.assign('/office/');throw new Error('Phiên đã hết hạn. Đăng nhập lại.');
    }
    if(decoded.kind!=='json'){
      if(isWrite){await retainUncertainWrite(action,payload,parameters,onReplayResolved);setConnectionState('uncertain',pendingMessage(prepared.persisted));throw new Error('Máy chủ trả phản hồi không đọc được. '+pendingMessage(prepared.persisted));}
      setConnectionState('error','Máy chủ trả phản hồi không đọc được. Bấm “Tải lại” để thử lại.');
      throw new Error('Phản hồi từ máy chủ không hợp lệ.');
    }
    const result=decoded.body;
    if(isWrite&&response.status>=500){await retainUncertainWrite(action,payload,parameters,onReplayResolved);setConnectionState('uncertain',pendingMessage(prepared.persisted));throw new Error((result.error||'Máy chủ chưa xác nhận thao tác.')+' '+pendingMessage(prepared.persisted));}
    if(!result.ok){
      if(isWrite)clearWriteRecovery(prepared.key);
      syncConnectionState();
      throw new Error(result.error||'Không thực hiện được yêu cầu.');
    }
    if(isWrite)clearWriteRecovery(prepared.key);
    syncConnectionState();
    return result;
  }
  const cell = (row, text, cls = '') => { const el = document.createElement('td'); el.textContent = text ?? '—'; el.className = cls; row.append(el); return el; };
  const option = (value, text) => { const o = document.createElement('option'); o.value=value; o.textContent=text; return o; };
  const locationLabel = value => ({WAREHOUSE:'Trong kho',CNC_SHOP:'Đang sử dụng',INSPECTION:'Chờ kiểm định',SCRAP_BIN:'Phế liệu',NEW:'Mới',USED_1X:'Me còn bén',OLD:'Dao cũ',SCRAPPED:'Đã hủy',ADVANCED_TO_FLOOR:'Đang thi công',RETURNED_REMNANT:'Cuộn lẻ trong kho',FULLY_CONSUMED:'Đã quyết toán'}[value]||value);
  function printLabel(code,description,remnant=false) {
    if(!window.qrcode){notice('Bộ tạo QR chưa sẵn sàng.',true);return;}
    const qr=qrcode(0,'M');qr.addData(remnant?new URL(`/office/san-xuat?remnant=${encodeURIComponent(code)}`,location.origin).href:code);qr.make();
    const host=document.getElementById('qr-content');host.replaceChildren();
    const image=document.createElement('div');image.innerHTML=qr.createSvgTag(4,8);host.append(image);
    const title=document.createElement('p');title.className='mono';title.textContent=code;host.append(title);
    const detail=document.createElement('p');detail.textContent=description;host.append(detail);
    const dialog=document.getElementById('qr-dialog'),opener=document.activeElement;
    dialog.onclose=()=>{if(opener?.isConnected)opener.focus();};
    dialog.showModal();
  }
  function closeOnBackdrop(dialog) {
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const bounds=dialog.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();
    });
  }
  async function chooseRemnant(code) {
    const result=await api('production_remnant_resolve',undefined,{code});const r=result.remnant;
    const form=document.getElementById('wip-form');
    if(!Array.from(form.elements.stock_item_id.options).some(o=>o.value===String(r.stock_item_id)))form.elements.stock_item_id.append(option(r.stock_item_id,`${r.remnant_qr_code} / ${r.rack_location}`));
    form.elements.stock_item_id.value=r.stock_item_id;form.elements.parent_wip_id.value=r.id;
    form.elements.parent_wip_id.dataset.autoSuggestedId='';
    document.getElementById('remnant-hint').textContent=`Đã tra cứu ${r.remnant_qr_code}: còn ${r.available_length_meters} m. Chưa cấp vật tư.`;
  }
  function actionButton(cell, text, action, payload, fields = []) {
    const b = document.createElement('button'); b.type='button'; b.textContent=text;
    b.onclick = () => openAction(text, action, payload, fields, b); cell.append(b);
  }
  function openAction(title, action, payload, fields, opener) {
    const dialog = document.getElementById('action-dialog');
    document.getElementById('action-title').textContent = title;
    const host = document.getElementById('action-fields'); host.replaceChildren();
    fields.forEach(f => {
      const label = document.createElement('label'); label.textContent=f.label;
      const input=document.createElement(f.options?'select':'input'); input.name=f.name; input.required=!f.optional;
      if(f.options) f.options.forEach(([v,t])=>input.append(option(v,t)));
      else {input.type=f.type||'text';if(f.type==='number'){input.min='0';input.step='.01';}}
      label.append(input);host.append(label);
    });
    const form=document.getElementById('action-form');
    form.onsubmit=async event=>{
      event.preventDefault();const button=form.querySelector('button');button.disabled=true;
      try { const result=await api(action,{...payload,...Object.fromEntries(new FormData(form))});dialog.close();notice(result.message||'Đã ghi nhận.');await load();if(!opener?.isConnected)document.getElementById('refresh')?.focus(); }
      catch(error){notice(error.message,true);} finally{button.disabled=false;}
    };
    dialog.onclose=()=>{if(opener?.isConnected)opener.focus();};dialog.showModal();host.querySelector('input,select')?.focus();
  }
  async function load() {
    state = await api('production_workbench',undefined,{before,wip_before:wipBefore});
    const warehouse=['ADMIN','WAREHOUSE'].includes(state.role), inspector=['ADMIN','INSPECTOR'].includes(state.role), costViewer=['ADMIN','ACCOUNTANT'].includes(state.role);
    document.getElementById('issue-section').hidden=!(warehouse||state.role==='CNC');
    document.getElementById('holder-label').hidden=!warehouse;
    document.getElementById('manual-entry').hidden=!warehouse;
    document.getElementById('wip-issue-section').hidden=!warehouse;
    document.getElementById('receive-selected').hidden=!warehouse;
    document.getElementById('catalog-section').hidden=!warehouse;
    document.getElementById('add-tool').hidden=state.role!=='ADMIN';
    const staffSection=document.getElementById('staff-section');
    if(staffSection)staffSection.hidden=state.role!=='ADMIN';
    renderStaff();
    const holder=document.querySelector('[name=holder_user_id]'), engineer=document.querySelector('[name=engineer_user_id]');
    const oldHolder=holder.value, oldEngineer=engineer.value;
    holder.replaceChildren(option('','Chọn nhân sự'));engineer.replaceChildren(option('','Chọn kỹ sư'));
    state.people.forEach(p=>{const name=`${p.full_name}${p.employee_code?' / '+p.employee_code:''}`;holder.append(option(p.id,name));engineer.append(option(p.id,name));});
    holder.value=oldHolder;engineer.value=oldEngineer;
    const stock=document.querySelector('[name=stock_item_id]');const oldStock=stock.value;stock.replaceChildren(option('','Chọn tồn theo vị trí'));
    state.stock.forEach(s=>stock.append(option(s.id,`${s.sku} / ${s.location_code} / ${s.qty_on_hand} m`)));stock.value=oldStock;
    const stockSearch=document.getElementById('stock-search');
    if(stockSearch&&stockSearch.value.trim().length>=2)searchStocks(stockSearch.value.trim());
    const rows=document.getElementById('movements');rows.replaceChildren();
    state.movements.forEach(m=>{
      const row=document.createElement('tr');cell(row,m.tool_code,'mono');cell(row,`${m.drawing_code} / ${m.operator_name}`);cell(row,m.voided_at?'Đã đảo phiếu cấp nhầm':m.inspected_at?'Đã kiểm định':locationLabel(m.current_location));cell(row,m.issued_at,'mono');const actions=cell(row,'');
      if(!m.returned_at){
        if(Number(m.holder_user_id)===Number(state.user_id)&&!m.return_requested_at) actionButton(actions,'Đề nghị trả','production_return_request',{movement_id:m.id});
        if(warehouse) {
          const select=document.createElement('input');select.type='checkbox';select.value=m.id;select.name='receive-id';select.setAttribute('aria-label',`Chọn phiếu ${m.id} / ${m.tool_code}`);actions.append(select);
          actionButton(actions,'Nhận vào kiểm định','production_tool_checkin',{movement_id:m.id});
        }
      }else if(!m.inspected_at&&m.current_location==='INSPECTION'&&inspector){
        actionButton(actions,'Kiểm định','production_tool_inspect',{movement_id:m.id},[{name:'returned_status',label:'Phân loại',options:[['USED_1X','Me còn bén'],['OLD','Dao cũ'],['SCRAPPED','Phế liệu']]},{name:'flank_wear_vb_mm',label:'Độ mòn VB (mm)',type:'number'},{name:'note',label:'Ghi chú kiểm định / lý do hủy'}]);
      }
      if(warehouse&&Number(m.is_self_checkout)&&!m.reconciled_at)actionButton(actions,'Đối soát ca đêm','production_night_reconcile',{movement_id:m.id});
      if(state.role==='ADMIN'&&!m.returned_at)actionButton(actions,'Đảo phiếu cấp nhầm','production_tool_issue_reverse',{movement_id:m.id,physical_return_confirmed:true},[{name:'reason',label:'Xác nhận đã thấy đúng dao tại kho; ghi lý do đảo phiếu'}]);
      rows.append(row);
    });
    if(!state.movements.length){const row=document.createElement('tr');cell(row,'Chưa có phiếu trong phạm vi của bạn.').colSpan=5;rows.append(row);}
    const open=state.movements.filter(m=>!m.returned_at).length;
    const inspection=state.movements.filter(m=>m.returned_at&&!m.inspected_at&&m.current_location==='INSPECTION').length;
    document.getElementById('summary').textContent=`${open} phiếu đang mượn / ${inspection} phiếu chờ kiểm định trong danh sách.`;
    if(!document.getElementById('older-movements')){
      const navigation=document.createElement('div');navigation.className='actions';
      const first=document.createElement('button');first.type='button';first.textContent='Phiếu dao mới nhất';first.onclick=()=>{before=0;load().catch(e=>notice(e.message,true));};
      const older=document.createElement('button');older.id='older-movements';older.type='button';older.textContent='Phiếu dao cũ hơn';older.onclick=()=>{before=Math.min(...state.movements.map(m=>Number(m.id)));load().catch(e=>notice(e.message,true));};
      navigation.append(first,older);rows.closest('section').append(navigation);
    }
    document.getElementById('older-movements').disabled=state.movements.length<200;
    document.getElementById('older-wip').disabled=state.wip.length<200;
    const catalog=document.getElementById('tool-catalog');catalog.replaceChildren();
    if(warehouse)state.tools.forEach(t=>{const row=document.createElement('tr');cell(row,t.tool_code,'mono');cell(row,t.oem_specs||t.tool_name);cell(row,t.manufacturer_code||'-','mono');cell(row,`${locationLabel(t.current_location)} / ${locationLabel(t.current_status)}`);cell(row,Number(t.self_checkout_enabled)?'Đã mở':'Đang khóa');const actions=cell(row,'');
      if(state.role==='ADMIN')actionButton(actions,Number(t.self_checkout_enabled)?'Khóa tự nhận':'Mở tự nhận','production_tool_eligibility',{tool_instance_id:t.id,enabled:Number(t.self_checkout_enabled)?0:1},[{name:'reason',label:'Lý do / xác nhận đã kiểm kê'}]);
      actionButton(actions,'Ghi cấp lại tem','production_tool_relabel',{tool_instance_id:t.id},[{name:'reason',label:'Lý do cấp lại và đối chiếu mã cán'}]);
      const print=document.createElement('button');print.type='button';print.textContent='In mã hiện có';print.onclick=()=>printLabel(t.tool_code,t.oem_specs||t.tool_name);actions.append(print);catalog.append(row);
    });
    const wip=document.getElementById('wip');wip.replaceChildren();
    state.wip.forEach(w=>{const row=document.createElement('tr');cell(row,`${w.advance_code} / ${w.project_code}`,'mono');cell(row,w.engineer_name);cell(row,w.advance_length_meters,'num');cell(row,w.available_length_meters,'num');const wipStatus=w.status==='RETURNED_REMNANT'&&Number(w.available_length_meters)<=0?'Đã cấp hết':locationLabel(w.status);const actions=cell(row,wipStatus);
      if(warehouse&&w.status==='ADVANCED_TO_FLOOR')actionButton(actions,'Nhận vật tư trả','production_wip_return',{wip_id:w.id},[{name:'returned_length_meters',label:'Số mét thực nhận',type:'number'},{name:'measurement_method',label:'Phương pháp đo',options:[['LASER_MARKING','Số mét trên ống'],['MANUAL_TAPE','Thước dây'],['WEIGHT_TARE','Cân trừ bì đã xác minh']]}]);
      if(warehouse&&w.status==='RETURNED_REMNANT'&&w.remnant_qr_code&&Number(w.available_length_meters)>0){const print=document.createElement('button');print.type='button';print.textContent='In tem cuộn lẻ';print.onclick=()=>printLabel(w.remnant_qr_code,`${w.project_code} / còn ${w.available_length_meters} m / ${w.rack_location}`,true);actions.append(print);}
      if(state.role==='ENGINEER'&&w.status==='ADVANCED_TO_FLOOR')actionButton(actions,'Đề nghị hoàn trả','production_wip_return_request',{wip_id:w.id},[{name:'returned_length_meters',label:'Số mét dự kiến trả',type:'number'}]);
      if(costViewer){
        const cost=document.createElement('p');
        if(w.consumed_cost_vnd!==null&&w.consumed_cost_vnd!==undefined&&Number.isFinite(Number(w.consumed_cost_vnd))&&Number(w.consumed_cost_vnd)>=0){
          let label=`Chi phí tiêu hao: ${Number(w.consumed_cost_vnd).toLocaleString('vi-VN')} đ`;
          const scrapLength=Number(w.scrap_length_meters);
          if(Number.isFinite(scrapLength)&&scrapLength>0){
            if(w.scrap_cost_vnd!==null&&w.scrap_cost_vnd!==undefined&&Number.isFinite(Number(w.scrap_cost_vnd))&&Number(w.scrap_cost_vnd)>=0) label+=`; giá trị phế liệu: ${Number(w.scrap_cost_vnd).toLocaleString('vi-VN')} đ`;
            else label+='; giá trị phế liệu chưa xác minh';
          }
          cost.textContent=label;
        }
        else if(w.status==='ADVANCED_TO_FLOOR'&&w.unit_cost_landed_vnd!==null&&w.unit_cost_landed_vnd!==undefined&&Number.isFinite(Number(w.unit_cost_landed_vnd))&&Number(w.unit_cost_landed_vnd)>=0) cost.textContent=`Giá vốn nguồn: ${Number(w.unit_cost_landed_vnd).toLocaleString('vi-VN')} đ/m; chi phí tiêu hao chưa quyết toán`;
        else if(w.status==='ADVANCED_TO_FLOOR') cost.textContent='Giá vốn nguồn chưa xác minh; chi phí tiêu hao chưa quyết toán';
        else cost.textContent='Chi phí tiêu hao: chưa xác minh giá vốn';
        actions.append(cost);
      }
      wip.append(row);
    });
  }
  function renderStaff() {
    const staffBody=document.getElementById('staff-list');
    if(!staffBody)return;
    staffBody.replaceChildren();
    if(!state||state.role!=='ADMIN')return;
    const roleMap={ADMIN:'Admin',CNC:'Thợ CNC',WAREHOUSE:'Thủ kho',INSPECTOR:'Kiểm định QC',ENGINEER:'Kỹ sư',SUPERVISOR:'Quản đốc',SALES:'Nhân sự'};
    (state.staff||[]).forEach(s=>{
      const row=document.createElement('tr');
      cell(row,s.employee_code||'-','mono');
      cell(row,s.email?`${s.full_name} (${s.email})`:s.full_name);
      const effRole=s.role==='ADMIN'?'ADMIN':(s.workshop_role||s.role);
      cell(row,roleMap[effRole]||effRole);
      const stText=Number(s.status)===1?(Number(s.must_change_password)?'Hoạt động (chờ đổi MK)':'Hoạt động'):'Đã khóa';
      cell(row,stText);
      const openTools=Number(s.open_tools_count||0), openWip=Number(s.open_wip_count||0);
      cell(row,`${openTools} dao / ${openWip} VT`);
      const actions=cell(row,'');
      if(s.role!=='ADMIN'&&Number(s.status)===1){
        actionButton(actions,'Khóa & Bàn giao','production_staff_disable',{user_id:s.id},[{name:'reason',label:`Lý do khóa (đang giữ ${openTools} dao, ${openWip} VT)`}]);
      }
      staffBody.append(row);
    });
  }
  async function searchStocks(query) {
    const request=++stockSearchRequest,status=document.getElementById('stock-search-results'),stock=document.querySelector('[name=stock_item_id]'),parent=document.querySelector('[name=parent_wip_id]');
    stock.disabled=true;stock.replaceChildren(option('','Đang tìm nguồn tồn...'));
    status.textContent='Đang tìm nguồn tồn...';
    try{
      const result=await api('production_stock_search',undefined,{q:query});
      if(request!==stockSearchRequest)return;
      stock.replaceChildren(option('','Chọn nguồn tồn theo kết quả tìm'));
      result.stocks.forEach(item=>stock.append(option(item.id,`${item.sku} / ${item.name_vn} / ${item.location_code} / ${item.qty_on_hand} m`)));
      stock.disabled=false;
      parent.value='';parent.dataset.autoSuggestedId='';
      document.getElementById('remnant-hint').textContent='Chọn nguồn và chiều dài để tìm cuộn lẻ phù hợp.';
      status.textContent=result.stocks.length?`Tìm thấy ${result.stocks.length} nguồn tồn (tối đa 50 kết quả).`:'Không có nguồn tồn phù hợp.';
    }catch(error){if(request===stockSearchRequest)status.textContent=error.message;}
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    closeOnBackdrop(document.getElementById('action-dialog'));
    closeOnBackdrop(document.getElementById('qr-dialog'));
    document.getElementById('action-close').onclick=()=>document.getElementById('action-dialog').close();
    document.getElementById('qr-close').onclick=()=>document.getElementById('qr-dialog').close();
    document.getElementById('qr-print').onclick=()=>window.print();
    document.getElementById('first-wip').onclick=()=>{wipBefore=0;load().catch(e=>notice(e.message,true));};
    document.getElementById('older-wip').onclick=()=>{wipBefore=Math.min(...state.wip.map(w=>Number(w.id)));load().catch(e=>notice(e.message,true));};
    document.getElementById('scan-remnant').onclick=()=>TTVinaScanner.open(tool=>chooseRemnant(tool.tool_code),state.wip.filter(w=>w.status==='RETURNED_REMNANT'&&w.remnant_qr_code&&Number(w.available_length_meters)>0).map(w=>({tool_code:w.remnant_qr_code}))).catch(e=>notice(e.message,true));
    document.getElementById('add-tool').onclick=event=>openAction('Thêm cá thể dao','production_tool_create',{},[{name:'tool_code',label:'Mã chung trên tem và cán'},{name:'tool_name',label:'Tên dao'},{name:'category_prefix',label:'Nhóm dao'},{name:'oem_specs',label:'Quy cách OEM',optional:true},{name:'manufacturer_code',label:'Mã NSX / hộp (tùy chọn)',optional:true}],event.target);
    const toggleStaffPw=document.getElementById('toggle-staff-password'), staffPwInput=document.getElementById('staff-initial-password');
    if(toggleStaffPw&&staffPwInput){
      toggleStaffPw.onclick=()=>{
        const show=staffPwInput.type==='password';
        staffPwInput.type=show?'text':'password';
        toggleStaffPw.setAttribute('aria-pressed',show?'true':'false');
        const openIcon=toggleStaffPw.querySelector('.eye-open'), closedIcon=toggleStaffPw.querySelector('.eye-closed');
        if(openIcon)openIcon.hidden=show;
        if(closedIcon)closedIcon.hidden=!show;
      };
    }
    const staffForm=document.getElementById('staff-form');
    if(staffForm){
      staffForm.onsubmit=async event=>{
        event.preventDefault();
        const btn=staffForm.querySelector('button[type="submit"]');
        if(btn)btn.disabled=true;
        try{
          const fd=new FormData(staffForm);
          const payload={
            employee_code:String(fd.get('employee_code')||'').trim(),
            full_name:String(fd.get('full_name')||'').trim(),
            workshop_role:String(fd.get('workshop_role')||'').trim(),
            initial_password:String(fd.get('initial_password')||''),
            reason:String(fd.get('reason')||'').trim()
          };
          const emailVal=String(fd.get('email')||'').trim();
          if(emailVal)payload.email=emailVal;
          const res=await api('production_staff_create',payload);
          notice(res.message||'Đã tạo tài khoản xưởng');
          staffForm.reset();
          if(staffPwInput&&toggleStaffPw){
            staffPwInput.type='password';
            toggleStaffPw.setAttribute('aria-pressed','false');
            const openIcon=toggleStaffPw.querySelector('.eye-open'), closedIcon=toggleStaffPw.querySelector('.eye-closed');
            if(openIcon)openIcon.hidden=false;
            if(closedIcon)closedIcon.hidden=true;
          }
          await load();
        }catch(err){notice(err.message,true);}
        finally{if(btn)btn.disabled=false;}
      };
    }
    document.getElementById('receive-selected').onclick=event=>{
      const items=Array.from(document.querySelectorAll('[name=receive-id]:checked'),el=>({movement_id:Number(el.value)}));
      if(!items.length){notice('Chọn ít nhất một phiếu cần nhận.',true);return;}
      openAction(`Nhận ${items.length} phiếu vào kiểm định`,'production_tool_batch_checkin',{items},[],event.target);
    };
    document.getElementById('refresh').onclick=()=>load().then(()=>notice('Đã tải lại.')).catch(e=>notice(e.message,true));
    document.getElementById('retry-pending-write').onclick=async()=>{
      const pending=recovery?.getReplay(),onResolved=replayResolution;
      if(!pending||typeof onResolved!=='function'){syncConnectionState();notice('Payload gốc không còn trong tab. Nhờ quản lý đối chiếu trước khi thử lại.',true);return;}
      replayInFlight=true;updateRetryPendingButton();
      const retryStartedAt=performance.now();
      try{const result=await api(pending.action,pending.payload,pending.parameters,onResolved);await onResolved(result,retryStartedAt);}
      catch(error){notice(error.message,true);}
      finally{replayInFlight=false;updateRetryPendingButton();}
    };
    document.getElementById('logout').onclick=async()=>{await TTVinaScanner.stop();await fetch('/office/api.php?action=logout',{method:'POST'});location.assign('/office/');};
    document.getElementById('open-scanner').onclick=async()=>{
      const unresolved=recovery?.getPending();
      if(unresolved){notice(pendingMessage(unresolved.persisted),true);return;}
      const form=document.getElementById('issue-form'),drawing=form.elements.drawing_code.value.trim();
      if(!drawing){form.elements.drawing_code.focus();notice('Nhập bản vẽ trước khi quét.',true);return;}
      try{await TTVinaScanner.open(async (tool,evidence)=>{
        const payload={tool_code:tool.tool_code,drawing_code:drawing,evidence};
        const scanRequestStartedAt=performance.now();
        const applyScanResult=(result,requestStartedAt=scanRequestStartedAt)=>{
        scan=createScanState(result,tool.tool_code,drawing,requestStartedAt);
        form.elements.tool_code.value=tool.tool_code;form.elements.tool_code.readOnly=true;
        form.elements.manual_reason.value='';form.elements.manual_reason.required=false;document.getElementById('reason-label').hidden=true;document.getElementById('manual-entry-help').hidden=true;
        document.getElementById('tool-detail').textContent=`${tool.tool_code} / ${tool.oem_specs||tool.tool_name}. Kiểm tra hộp trước khi xác nhận.`;
        notice('Đã đọc mã, chưa cấp dao. Kiểm tra và bấm xác nhận.');
        };
        const result=await api('production_scan_create',payload,{},applyScanResult);
        applyScanResult(result);
      },state.tools);}catch(e){notice(e.message,true);}
    };
    document.getElementById('manual-entry').onclick=()=>{scan=null;const form=document.getElementById('issue-form');form.elements.tool_code.readOnly=false;form.elements.manual_reason.required=true;document.getElementById('reason-label').hidden=false;document.getElementById('manual-entry-help').hidden=false;form.elements.tool_code.focus();};
    document.getElementById('issue-form').onsubmit=async event=>{
      event.preventDefault();const form=event.target,button=document.getElementById('issue-submit');button.disabled=true;
      try{const p=Object.fromEntries(new FormData(form));
        if(scan){if(!scanMatches(scan,p))throw new Error('Phiên quét không còn khớp. Quét lại tem.');p.scan_token=scan.token;}
        const result=await api(state.role==='CNC'?'production_self_checkout':'production_tool_checkout',p);
        notice(result.message);scan=null;form.elements.tool_code.value='';form.elements.manual_reason.value='';await load();
      }catch(error){notice(error.message,true);}finally{button.disabled=false;}
    };
    document.getElementById('wip-form').onsubmit=async event=>{event.preventDefault();const form=event.target,button=form.querySelector('button');button.disabled=true;try{await api('production_wip_advance',Object.fromEntries(new FormData(form)));notice('Đã ghi nhận cấp vật tư.');await load();}catch(e){notice(e.message,true);}finally{button.disabled=false;}};
    document.getElementById('wip-form').addEventListener('input',event=>{
      if(!state)return;
      const f=event.currentTarget,len=Number(f.elements.advance_length_meters.value),source=Number(f.elements.stock_item_id.value);
      const parent=f.elements.parent_wip_id,hint=document.getElementById('remnant-hint');
      if(event.target.name==='parent_wip_id'){parent.dataset.autoSuggestedId='';return;}
      if(event.target.name==='stock_item_id'){parent.value='';parent.dataset.autoSuggestedId='';}
      const request=++bestFitRequest;
      if(!source||!Number.isFinite(len)||len<=0){if(parent.value===parent.dataset.autoSuggestedId){parent.value='';parent.dataset.autoSuggestedId='';}hint.textContent='Chọn nguồn và chiều dài để tìm cuộn lẻ phù hợp.';return;}
      const priorAuto=parent.dataset.autoSuggestedId||'';
      const manualSelection=parent.value!==''&&parent.value!==priorAuto;
      hint.textContent='Đang tìm cuộn lẻ phù hợp…';
      api('production_remnant_best_fit',undefined,{stock_item_id:source,advance_length_meters:String(len)}).then(result=>{
        if(request!==bestFitRequest)return;
        const fit=result.remnant;
        if(manualSelection){
          hint.textContent=fit?`Đã chọn phiếu ${parent.value}. Gợi ý ngắn nhất: ${fit.remnant_qr_code} (${fit.available_length_meters} m); cần ghi lý do nếu chọn phiếu khác.`:`Đã chọn phiếu ${parent.value}; không có cuộn lẻ đủ dài khác trong nguồn này.`;
          return;
        }
        if(fit){parent.value=fit.id;parent.dataset.autoSuggestedId=String(fit.id);hint.textContent=`Gợi ý ngắn nhất: ${fit.remnant_qr_code} còn ${fit.available_length_meters} m. Kiểm tra cuộn thực tế trước khi cấp.`;}
        else{parent.value='';parent.dataset.autoSuggestedId='';hint.textContent='Không có cuộn lẻ đủ dài; kiểm tra tồn nguyên cuộn.';}
      }).catch(error=>{if(request===bestFitRequest)hint.textContent=error.message;});
    });
    const stockSearch=document.getElementById('stock-search');
    if(stockSearch)stockSearch.addEventListener('input',()=>{
      clearTimeout(stockSearchTimer);const query=stockSearch.value.trim(),request=++stockSearchRequest;
      const stock=document.querySelector('[name=stock_item_id]'),parent=document.querySelector('[name=parent_wip_id]');
      stock.replaceChildren(option('','Chọn nguồn tồn theo kết quả tìm'));stock.value='';parent.value='';parent.dataset.autoSuggestedId='';
      document.getElementById('remnant-hint').textContent='Chọn nguồn và chiều dài để tìm cuộn lẻ phù hợp.';
      if(query.length<2){
        stock.disabled=false;stock.replaceChildren(option('','Chọn tồn theo vị trí'));
        state.stock.forEach(item=>stock.append(option(item.id,`${item.sku} / ${item.location_code} / ${item.qty_on_hand} m`)));
        document.getElementById('stock-search-results').textContent='Danh sách ban đầu hiển thị tối đa 200 dòng; nhập ít nhất 2 ký tự để tìm thêm.';
        return;
      }
      stock.disabled=true;document.getElementById('stock-search-results').textContent='Đang tìm nguồn tồn...';
      stockSearchTimer=setTimeout(()=>{if(request===stockSearchRequest)searchStocks(query);},300);
    });
    document.getElementById('password-form').onsubmit=async event=>{event.preventDefault();try{await api('production_change_password',Object.fromEntries(new FormData(event.target)));location.assign('/office/');}catch(e){notice(e.message,true);}};
    if(document.body.dataset.passwordChange==='1'){document.getElementById('password-section').hidden=false;notice('Đổi mật khẩu ban đầu để tiếp tục.');return;}
    try{await load();notice('Dữ liệu đã tải. Kiểm tra mã trước khi xác nhận.');const remnant=new URLSearchParams(location.search).get('remnant');if(remnant)await chooseRemnant(remnant);}catch(e){notice(e.message,true);}
  });
})();
