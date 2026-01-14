import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Phone, User, Plus, Minus, Search, Trash2, ChevronLeft, Save, 
  MoreVertical, Info, Settings, RefreshCw, AlertCircle, 
  MapPin, Clock, CheckSquare, ChevronRight, CalendarDays,
  DollarSign, TrendingUp, CreditCard, BarChart3, LayoutGrid, Home,
  Image as ImageIcon, LogOut, ShieldCheck, UserCircle, Star, ShoppingBag,
  Smartphone, Edit3, Check, Users, Bell, MessageCircle, List, ChevronDown,
  Layout, UserPlus, CheckCircle, X, Loader2
} from 'lucide-react';

// --- ⚙️ [에어테이블 설정] ---
const DEFAULT_CONFIG = {
  apiKey: 'patDFZYmv5FjEXfnw.ff27f2317faafb6503dca3f4da4ce107213d7435acf04ac6d6a2a8f049348d94',
  baseId: 'apprSi8vomd2Kqsn0',
  customerTableId: 'tbl4uKq145Qme5ruR',
  menuTableId: 'tblZXxDUOCmgNa5f0',
  reservationTableId: 'tblxoaFe2gr15G2U1',
  salesTableId: 'tbldlB5uQMf0oG43d'
};

const SHOP_INFO = {
  name: "단골맛집 이모카세 안산점",
  address: "경기도 안산시 단원구...",
  phone: "031-1234-5678",
  hours: "매일 11:00 - 22:00",
  desc: "매일 아침 산지 직송 생아구와 꽃게 전문점",
  notice: "회원 가입 및 예약 문의는 전화 부탁드립니다."
};

// --- 커스텀 아이콘 ---
const UserCheck = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>
  </svg>
);

// --- 스마트 이미지 컴포넌트 ---
const SmartImage = ({ src, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);
  useEffect(() => { setImgSrc(src); setHasError(false); }, [src]);
  if (!imgSrc || hasError) return (
    <div className={`flex items-center justify-center bg-slate-100 text-slate-300 ${className}`}>
      <ImageIcon className="w-8 h-8 opacity-50" />
    </div>
  );
  return <img src={imgSrc} alt={alt} className={className} onError={() => setHasError(true)} />;
};

const Toast = ({ message, onClose }) => {
  useEffect(() => { const timer = setTimeout(onClose, 3000); return () => clearTimeout(timer); }, [onClose]);
  return (
    <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl z-[200] flex items-center gap-2 min-w-max animate-in fade-in slide-in-from-bottom-4 text-sm font-medium">
      <Info className="w-4 h-4 text-orange-400" />
      <span>{message}</span>
    </div>
  );
};

// --- 개별 스마트폰 화면 컴포넌트 ---
const StoreAppInstance = ({ 
  initialMode, 
  deviceLabel, 
  data, 
  onRefresh, 
  isGlobalLoading 
}) => {
  const [mode, setMode] = useState(initialMode);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('home'); 
  const [view, setView] = useState('dashboard');
  const [formData, setFormData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showShopInfo, setShowShopInfo] = useState(false); 
  const [reservationAlert, setReservationAlert] = useState(null); 
  
  const [calendarViewMode, setCalendarViewMode] = useState('list'); 
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date()); 
  const [customerSearchForResv, setCustomerSearchForResv] = useState(''); 

  const prevReservationsRef = useRef({});
  const { customers, menus, reservations, sales } = data;
  const apiConfig = DEFAULT_CONFIG;

  const isAdmin = mode === 'admin';
  const mySales = sales.filter(s => String(s.customerPhone) === String(currentUser?.phone || ""));
  const myReservations = reservations.filter(r => String(r.customerPhone) === String(currentUser?.phone || ""));

  const todayStr = new Date().toISOString().split('T')[0];
  const pendingCount = reservations.filter(r => String(r.status) === '신청중').length;
  
  const confirmedCount = reservations.filter(r => {
    const isConfirmed = String(r.status) === '예약확정';
    const resDateStr = r.date ? r.date.split('T')[0] : "";
    return isConfirmed && (resDateStr >= todayStr);
  }).length;

  // 실시간 상태 변화 감지 알림
  useEffect(() => {
    if (!isAdmin && isLoggedIn && currentUser && myReservations.length > 0) {
      myReservations.forEach(res => {
        const lastStatus = prevReservationsRef.current[res.id];
        
        if (lastStatus !== undefined && lastStatus !== res.status) {
          if (res.status === '예약확정') {
            setReservationAlert({
              type: 'success',
              title: '예약 확정 안내',
              message: "저희 가게에 많은 관심 감사드립니다. 예약이 확정 되었으니, 예약시간에 맞게 방문하시기 바랍니다. 감사합니다."
            });
          } else if (res.status === '예약 불가') {
            setReservationAlert({
              type: 'error',
              title: '예약 불가 안내',
              message: "고객님 죄송합니다. 아쉽게도 고객님이 예약한 날짜와 시간에 예약이 불가함을 알려드립니다. 다른 날짜와 시간을 선택해 주세요. 감사합니다."
            });
          }
        }
        prevReservationsRef.current[res.id] = res.status;
      });
    }
  }, [reservations, isAdmin, isLoggedIn, currentUser, myReservations]);

  const showToast = (msg) => setToastMsg(msg);
  const formatPhoneNumber = (v) => v ? v.replace(/[^\d]/g, "").replace(/(\d{3})(\d{3,4})(\d{4})/, "$1-$2-$3").slice(0, 13) : "";
  const formatPrice = (p) => new Intl.NumberFormat('ko-KR').format(p) + '원';
  
  const formatDate = (iso, time = false) => {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    const h = String(d.getHours()).padStart(2,'0');
    const min = String(d.getMinutes()).padStart(2,'0');
    return time ? `${y}.${m}.${day} ${h}:${min}` : `${y}.${m}.${day}`;
  };

  const getHeaders = () => ({ Authorization: `Bearer ${apiConfig.apiKey}`, 'Content-Type': 'application/json' });

  const handleLogin = () => {
    setLoginError('');
    if (mode === 'admin') { 
      setIsLoggedIn(true); 
      setView('dashboard'); 
      showToast("관리자 접속 완료"); 
    } else {
      const user = customers.find(c => String(c.name) === String(formData.loginName || "") && String(c.phone) === String(formData.loginPhone || ""));
      if (user) { 
        setCurrentUser(user); 
        setIsLoggedIn(true); 
        setView('dashboard'); 
        showToast(`${user.name}님 환영합니다!`); 
        reservations.filter(r => String(r.customerPhone) === String(user.phone)).forEach(r => {
          prevReservationsRef.current[r.id] = r.status;
        });
      } else {
        setLoginError("회원 정보를 찾을 수 없습니다.");
      }
    }
  };

  const handleLogout = () => { 
    setIsLoggedIn(false); 
    setFormData({}); 
    setCurrentUser(null); 
    setView('dashboard'); 
    showToast("로그아웃 되었습니다."); 
    prevReservationsRef.current = {}; 
  };

  const handleSaveData = async () => {
    if (activeTab === 'reservations' && !formData.customerPhone) {
      showToast("고객 정보를 먼저 선택해주세요.");
      return;
    }

    setIsActionLoading(true);
    const tableId = { customers: apiConfig.customerTableId, menus: apiConfig.menuTableId, reservations: apiConfig.reservationTableId, sales: apiConfig.salesTableId }[activeTab];
    const isEdit = !!formData.id;
    const url = `https://api.airtable.com/v0/${apiConfig.baseId}/${tableId}${isEdit ? "/" + formData.id : ""}`;
    const method = isEdit ? 'PATCH' : 'POST';

    const fields = {};
    if (activeTab === 'reservations') {
      let finalDate = formData.date;
      let finalMenuName = formData.menuName;
      let finalNote = formData.note || "";
      if (!isEdit && formData.selectedDay && formData.selectedTime) finalDate = new Date(`${formData.selectedDay}T${formData.selectedTime}:00`).toISOString();
      if (formData.menuBasket && Object.keys(formData.menuBasket).length > 0) finalMenuName = Object.entries(formData.menuBasket).filter(([_, qty]) => qty > 0).map(([name, qty]) => `${name}(${qty})`).join(', ');
      if (!isEdit && formData.peopleCount) finalNote = `[인원: ${formData.peopleCount}명] ${finalNote}`;
      const statusValue = isEdit ? String(formData.status) : '신청중';
      Object.assign(fields, { Date: finalDate, Status: statusValue, CustomerName: String(formData.customerName || ""), CustomerPhone: String(formData.customerPhone || ""), MenuName: String(finalMenuName || ""), Note: String(finalNote || "") });
    } else if (activeTab === 'customers') {
      const datePayload = isEdit ? {} : { Date: new Date().toISOString().split('T')[0] };
      Object.assign(fields, { 
        Name: String(formData.name || ""), 
        Phone: String(formData.phone || ""), 
        Sex: String(formData.sex || "남"),
        Address: String(formData.address || ""),
        Etc: String(formData.etc || ""),
        ...datePayload
      });
    } else if (activeTab === 'menus') {
      Object.assign(fields, { Name: String(formData.name || ""), Price: parseInt(formData.price) || 0, Category: String(formData.category || "식사"), IsActive: formData.isActive !== false });
    } else if (activeTab === 'sales') {
      Object.assign(fields, { Date: formData.date || new Date().toISOString().split('T')[0], Item: String(formData.item || ""), Amount: parseInt(formData.amount) || 0, CustomerName: String(formData.customerName || "") });
    }

    try {
      const res = await fetch(url, { method, headers: getHeaders(), body: JSON.stringify({ fields }) });
      if (res.ok) { 
        await onRefresh(true); 
        setView('list'); 
        showToast("정보가 저장되었습니다."); 
      } else {
        const err = await res.json();
        showToast(`오류: ${err.error.message}`);
      }
    } catch (e) { showToast("연동 오류"); }
    finally { setIsActionLoading(false); }
  };

  const handleTabChange = (tab, filterType = 'all') => {
    setActiveTab(tab);
    setView('list');
    setCalendarViewMode('list');
    if (tab === 'reservations') {
      if (filterType === 'confirmed') setSearchTerm('예약확정');
      else if (filterType === 'pending') setSearchTerm('신청중');
      else setSearchTerm('');
    } else {
      setSearchTerm('');
    }
  };

  const filteredData = () => {
    const term = searchTerm.toLowerCase();
    if (activeTab === 'reservations') {
      const base = reservations.filter(r => isAdmin || String(r.customerPhone) === String(currentUser?.phone || ""));
      return base.filter(r => {
        if (isAdmin && String(r.status) === '예약확정') {
          const resDateStr = r.date ? r.date.split('T')[0] : "";
          if (resDateStr < todayStr) return false;
        }
        return String(r.customerName || "").toLowerCase().includes(term) || 
               String(r.status || "").toLowerCase().includes(term) || 
               String(r.date || "").includes(term);
      });
    }
    if (activeTab === 'customers') return customers.filter(c => String(c.name || "").toLowerCase().includes(term) || String(c.phone || "").includes(term) || String(c.address || "").toLowerCase().includes(term));
    if (activeTab === 'menus') return menus.filter(m => String(m.name || "").toLowerCase().includes(term));
    if (activeTab === 'sales') return sales.filter(s => String(s.customerName || "").toLowerCase().includes(term) || String(s.item || "").toLowerCase().includes(term));
    return [];
  };

  const goToForm = (tab, item = null) => {
    setActiveTab(tab);
    setCustomerSearchForResv('');
    if (item) {
      if (tab === 'reservations') {
        setFormData({ ...item, selectedDay: item.date?.split('T')[0], selectedTime: item.date?.split('T')[1]?.slice(0, 5), menuBasket: {} });
      } else {
        setFormData({ ...item });
      }
    } else {
      if (tab === 'reservations') {
        setFormData({ selectedDay: new Date().toISOString().split('T')[0], selectedTime: "12:00", menuBasket: {}, peopleCount: 2, status: '신청중', customerName: currentUser?.name || '', customerPhone: currentUser?.phone || '' });
      } else if (tab === 'customers') {
        setFormData({ sex: '남', address: '', etc: '' });
      } else if (tab === 'menus') {
        setFormData({ isActive: true, category: '식사' });
      } else if (tab === 'sales') {
        setFormData({ date: new Date().toISOString().split('T')[0], amount: 0, item: '' });
      } else {
        setFormData({});
      }
    }
    setView('form');
  };

  const selectCustomerForReservation = (cust) => {
    setFormData({ ...formData, customerName: cust.name, customerPhone: cust.phone });
    setCustomerSearchForResv('');
    showToast(`${cust.name}님이 선택되었습니다.`);
  };

  const updateBasket = (menuName, delta) => {
    const basket = { ...(formData.menuBasket || {}) };
    const currentQty = basket[menuName] || 0;
    const newQty = Math.max(0, currentQty + delta);
    if (newQty === 0) delete basket[menuName]; else basket[menuName] = newQty;
    setFormData({ ...formData, menuBasket: basket });
  };

  const handleDeleteData = async (type, id) => {
    if (!window.confirm("정말로 삭제하시겠습니까?")) return;
    setIsActionLoading(true);
    const tableId = { customers: apiConfig.customerTableId, menus: apiConfig.menuTableId, reservations: apiConfig.reservationTableId, sales: apiConfig.salesTableId }[type];
    try {
      const res = await fetch(`https://api.airtable.com/v0/${apiConfig.baseId}/${tableId}/${id}`, { method: 'DELETE', headers: getHeaders() });
      if (res.ok) { await onRefresh(true); setView('list'); showToast("삭제가 완료되었습니다."); }
    } finally { setIsActionLoading(false); }
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let h = 11; h <= 20; h++) {
      slots.push(`${String(h).padStart(2, '0')}:00`);
      if (h < 20) slots.push(`${String(h).padStart(2, '0')}:30`);
    }
    return slots;
  };

  const renderWeeklyTimeline = () => {
    const start = new Date(currentCalendarDate);
    const day = start.getDay();
    const diff = start.getDate() - day;
    const sunday = new Date(start.setDate(diff));
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      week.push(d);
    }
    return week.map((date, idx) => {
      const dateStr = date.toISOString().split('T')[0];
      const dayReservations = reservations.filter(r => String(r.date).startsWith(dateStr) && r.status === '예약확정').sort((a,b) => new Date(a.date) - new Date(b.date));
      const isToday = dateStr === todayStr;
      return (
        <div key={idx} className={`p-4 border-b border-slate-100 last:border-0 ${isToday ? 'bg-orange-50/20' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-3 text-left">
             <div className="flex items-center gap-3">
               <div className={`w-10 h-10 flex flex-col items-center justify-center rounded-2xl font-black ${isToday ? 'bg-orange-500 text-white shadow-md' : 'bg-slate-50 text-slate-400'}`}>
                 <span className="text-[8px] leading-none">{['SUN','MON','TUE','WED','THU','FRI','SAT'][idx]}</span>
                 <span className="text-sm">{date.getDate()}</span>
               </div>
               <div>
                 <p className="text-xs font-black text-slate-800">{date.getMonth()+1}월 {date.getDate()}일</p>
                 <p className="text-[10px] font-bold text-slate-400">{dayReservations.length}건 확정</p>
               </div>
             </div>
          </div>
          <div className="space-y-2 pl-2 border-l-2 border-slate-50 ml-5 text-left">
            {dayReservations.length > 0 ? dayReservations.map(res => (
              <div key={res.id} onClick={() => goToForm('reservations', res)} className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm active:scale-[0.98] transition-all cursor-pointer">
                <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{res.date?.split('T')[1]?.slice(0, 5)}</span>
                <div className="flex-1 text-slate-800"><p className="text-xs font-black">{String(res.customerName)}님</p></div>
                <ChevronRight className="w-3 h-3 text-slate-300"/>
              </div>
            )) : <p className="text-[10px] text-slate-300 font-medium py-1">예약 없음</p>}
          </div>
        </div>
      );
    });
  };

  const renderMonthlyGrid = () => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const elements = [];
    for (let i = 0; i < firstDay; i++) elements.push(<div key={`e-${i}`} className="h-20 border-b border-r border-slate-50"></div>);
    for (let d = 1; d <= days; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasRes = reservations.some(r => String(r.date).startsWith(dateStr) && r.status === '예약확정');
      const isToday = dateStr === todayStr;
      elements.push(
        <div key={d} className={`h-20 border-b border-r border-slate-50 flex flex-col items-center justify-start p-2 relative ${isToday ? 'bg-orange-50/10' : ''}`}>
          <span className={`text-[11px] font-black ${isToday ? 'bg-orange-500 text-white w-5 h-5 flex items-center justify-center rounded-full' : 'text-slate-400'}`}>{d}</span>
          {hasRes && <div className="mt-2 flex flex-col gap-1 w-full overflow-hidden"><div className="bg-emerald-500 rounded-sm h-1 w-full opacity-60"></div></div>}
        </div>
      );
    }
    return elements;
  };

  return (
    <div className="flex flex-col items-center gap-2 scale-90 lg:scale-100">
      <div className="text-slate-500 font-black text-xs uppercase tracking-widest opacity-60 flex items-center gap-1">
        <Smartphone className="w-3 h-3"/> {deviceLabel}
      </div>
      <div className="relative w-[360px] h-[760px] bg-white rounded-[3.5rem] shadow-2xl border-[12px] border-slate-900 overflow-hidden flex flex-col font-sans">
        
        {/* 예약 알림 팝업 */}
        {reservationAlert && (
          <div className="absolute inset-0 z-[110] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-8 animate-in fade-in zoom-in-95">
            <div className="bg-white w-full rounded-[3rem] shadow-2xl overflow-hidden flex flex-col text-slate-800">
              <div className={`p-6 text-white text-center ${reservationAlert.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
                <CheckCircle className="w-10 h-10 mx-auto mb-2"/>
                <h2 className="font-black text-lg">{reservationAlert.title}</h2>
              </div>
              <div className="p-8 text-center space-y-6">
                <p className="text-[13px] font-bold text-slate-600 leading-relaxed break-keep">{reservationAlert.message}</p>
                <button onClick={() => setReservationAlert(null)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black active:scale-95 transition-all">확인</button>
              </div>
            </div>
          </div>
        )}

        {/* 매장 정보 팝업 */}
        {showShopInfo && (
          <div className="absolute inset-0 z-[100] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in zoom-in-95">
            <div className="bg-white w-full rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[80%] text-slate-800">
              <div className="bg-emerald-600 p-6 text-white text-center relative">
                <h2 className="font-black text-lg">매장 정보</h2>
                <button onClick={() => setShowShopInfo(false)} className="absolute right-4 top-5 p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"><X className="w-4 h-4"/></button>
              </div>
              <div className="p-6 space-y-5 overflow-y-auto no-scrollbar text-left">
                <div className="flex items-start gap-3"><MapPin className="w-5 h-5 text-emerald-600 shrink-0"/><p className="text-xs font-bold leading-snug">{SHOP_INFO.address}</p></div>
                <div className="flex items-start gap-3"><Phone className="w-5 h-5 text-emerald-600 shrink-0"/><p className="text-xs font-bold">{SHOP_INFO.phone}</p></div>
                <div className="flex items-start gap-3"><Clock className="w-5 h-5 text-emerald-600 shrink-0"/><p className="text-xs font-bold">{SHOP_INFO.hours}</p></div>
                <button onClick={() => setShowShopInfo(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-lg mt-4">확인</button>
              </div>
            </div>
          </div>
        )}

        {/* 상단바 */}
        {isLoggedIn && (
          <div className={`p-4 flex justify-between items-center h-16 shrink-0 z-20 shadow-sm ${isAdmin ? 'bg-emerald-700 text-white' : 'bg-white text-slate-800 border-b'}`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              {isAdmin ? <ShieldCheck className="w-4 h-4"/> : <UserCircle className="w-5 h-5 text-orange-500"/>}
              {isAdmin ? '실시간 통합 관리' : `${String(currentUser?.name)}님`}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowShopInfo(true)} className={`p-2 rounded-full transition-colors ${isAdmin ? 'hover:bg-white/10' : 'hover:bg-slate-100 text-slate-400'}`}><Info className="w-4 h-4"/></button>
              <button onClick={handleLogout} className={`p-2 rounded-full transition-colors ${isAdmin ? 'hover:bg-white/10' : 'hover:bg-slate-100 text-slate-400'}`}><LogOut className="w-4 h-4"/></button>
            </div>
          </div>
        )}

        {/* 메인 콘텐츠 영역 */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative pb-24 text-slate-800">
          {!isLoggedIn ? (
            <div className="p-8 flex flex-col h-full bg-white animate-in fade-in">
              <div className="text-center mt-12 mb-10">
                <div className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-white mb-4 shadow-xl ${isAdmin ? 'bg-emerald-600':'bg-orange-500'}`}>
                  {isAdmin ? <ShieldCheck className="w-10 h-10"/> : <Smartphone className="w-10 h-10"/>}
                </div>
                <h1 className="text-2xl font-black text-slate-800">{SHOP_INFO.name}</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time Service Manager</p>
              </div>
              <div className="space-y-4">
                {mode === 'customer' ? (
                  <>
                    <input className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none font-bold text-slate-800 shadow-inner" placeholder="이름" value={formData.loginName || ''} onChange={e => setFormData({...formData, loginName: e.target.value})} />
                    <input className="w-full p-4 bg-slate-50 border-none rounded-2xl outline-none font-bold text-slate-800 shadow-inner" placeholder="전화번호" value={formData.loginPhone || ''} onChange={e => setFormData({...formData, loginPhone: formatPhoneNumber(e.target.value)})} />
                    {loginError && <p className="text-red-500 text-xs font-bold px-2">{loginError}</p>}
                    <button onClick={handleLogin} className="w-full py-4 bg-orange-500 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all">단골 입장</button>
                  </>
                ) : ( 
                  <button onClick={handleLogin} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg active:scale-95 transition-all">관리자 접속</button> 
                )}
              </div>
            </div>
          ) : view === 'dashboard' ? (
            isAdmin ? (
              <div className="p-5 space-y-6 animate-in slide-in-from-bottom-4">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase">Today Revenue</p>
                    <h2 className="text-2xl font-black text-emerald-600">
                      {formatPrice(sales.filter(s => s.date === todayStr).reduce((acc, cur) => acc + (parseInt(cur.amount) || 0), 0))}
                    </h2>
                  </div>
                  <button onClick={() => onRefresh(true)} className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl active:bg-emerald-100 transition-colors">
                    <RefreshCw className={`w-5 h-5 ${isGlobalLoading ? 'animate-spin' : ''}`}/>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button onClick={() => handleTabChange('reservations', 'pending')} className={`p-6 rounded-[2rem] border-2 flex items-center justify-between shadow-sm transition-all ${pendingCount > 0 ? 'bg-orange-500 border-orange-600 text-white animate-pulse' : 'bg-white border-slate-100 text-slate-800'}`}>
                    <div className="text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-80">New Requests</p>
                      <h4 className="text-xl font-black">신규 신청 건수</h4>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-xl font-black">{pendingCount}</div>
                  </button>
                  <button onClick={() => handleTabChange('reservations', 'confirmed')} className="p-6 rounded-[2rem] bg-white border border-slate-100 flex items-center justify-between shadow-sm active:scale-95 text-slate-800">
                    <div className="text-left">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Active Confirmed</p>
                      <h4 className="text-xl font-black text-emerald-600">예약 확정 건수</h4>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xl font-black">{confirmedCount}</div>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => handleTabChange('customers')} className="aspect-square bg-white rounded-[2rem] shadow-sm flex flex-col items-center justify-center gap-2 border border-slate-50 active:scale-95 group transition-all">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all"><Users className="w-6 h-6"/></div>
                    <p className="text-sm font-black">고객 명단</p>
                  </button>
                  <button onClick={() => handleTabChange('menus')} className="aspect-square bg-white rounded-[2rem] shadow-sm flex flex-col items-center justify-center gap-2 border border-slate-50 active:scale-95 group transition-all">
                    <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center group-hover:bg-orange-50 group-hover:text-white transition-all"><CheckSquare className="w-6 h-6"/></div>
                    <p className="text-sm font-black">메뉴 설정</p>
                  </button>
                  <button onClick={() => handleTabChange('reservations', 'confirmed')} className="aspect-square bg-white rounded-[2rem] shadow-sm flex flex-col items-center justify-center gap-2 border border-slate-50 active:scale-95 group transition-all">
                    <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all"><CalendarDays className="w-6 h-6"/></div>
                    <p className="text-sm font-black">전체 예약</p>
                  </button>
                  <button onClick={() => handleTabChange('sales')} className="aspect-square bg-white rounded-[2rem] shadow-sm flex flex-col items-center justify-center gap-2 border border-slate-50 active:scale-95 group transition-all">
                    <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all"><CreditCard className="w-6 h-6"/></div>
                    <p className="text-sm font-black">판매 기록</p>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-6 animate-in fade-in duration-700">
                <div className="bg-emerald-600 p-6 rounded-[2.5rem] text-white shadow-xl text-left relative overflow-hidden">
                   <div className="relative z-10">
                    <Star className="w-6 h-6 text-yellow-300 fill-yellow-300 mb-2"/>
                    <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-1">My Spendings</p>
                    <h2 className="text-3xl font-black mb-4">{formatPrice(mySales.reduce((acc,cur)=>acc+(parseInt(cur.amount)||0), 0))}</h2>
                    <button onClick={() => goToForm('reservations')} className="bg-white text-emerald-600 px-6 py-2 rounded-2xl text-[11px] font-black shadow-sm active:scale-95 transition">간편 예약하기</button>
                   </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-black text-slate-800 text-lg px-1 flex items-center gap-2 text-left">
                    <CheckSquare className="w-5 h-5 text-orange-500"/> 맛있는 메뉴판
                  </h3>
                  <div className="grid grid-cols-2 gap-4 pb-4">
                    {menus.filter(m => m.isActive).map(item => (
                      <div key={item.id} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col transition-transform active:scale-95 group">
                        <div className="h-32 w-full bg-slate-100">
                          <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between text-left">
                          <p className="font-black text-[11px] line-clamp-1">{String(item.name)}</p>
                          <p className="text-orange-600 text-xs font-black text-right mt-1">{formatPrice(item.price)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={handleLogout} className="w-full py-4 bg-slate-100 text-slate-500 rounded-[2rem] font-black flex items-center justify-center gap-2 active:scale-95 mt-4 border border-slate-200">
                  <LogOut className="w-5 h-5" /> 로그아웃
                </button>
              </div>
            )
          ) : view === 'list' ? (
            <div className="p-4 space-y-4 animate-in slide-in-from-right-4">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <button onClick={() => setView('dashboard')} className="p-1.5 bg-white rounded-xl shadow-sm border text-slate-400 hover:text-slate-600"><ChevronLeft className="w-5 h-5"/></button>
                  <h3 className="font-black uppercase text-[10px] text-slate-500">{String(activeTab)} {searchTerm ? `(${searchTerm})` : ''}</h3>
                </div>
                <div className="flex gap-1 items-center">
                  {isAdmin && (activeTab === 'reservations') && (
                    <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                      <button onClick={() => setCalendarViewMode('list')} className={`p-2 rounded-lg transition-all ${calendarViewMode === 'list' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`} title="목록"><List className="w-4 h-4"/></button>
                      <button onClick={() => setCalendarViewMode('weekly')} className={`p-2 rounded-lg transition-all ${calendarViewMode === 'weekly' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`} title="주간"><Clock className="w-4 h-4"/></button>
                      <button onClick={() => setCalendarViewMode('monthly')} className={`p-2 rounded-lg transition-all ${calendarViewMode === 'monthly' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`} title="월간"><CalendarDays className="w-4 h-4"/></button>
                    </div>
                  )}
                  {isAdmin && <button onClick={() => goToForm(activeTab)} className="p-2 bg-emerald-600 text-white rounded-xl shadow-md active:scale-95 ml-1"><Plus className="w-4 h-4"/></button>}
                </div>
              </div>

              {calendarViewMode === 'list' ? (
                <div className="space-y-3 pb-20 px-1">
                  <div className="relative">
                    <Search className="absolute left-4 top-3 text-slate-400 w-4 h-4" />
                    <input type="text" placeholder="검색..." className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-100 text-sm outline-none shadow-sm font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                  {activeTab === 'reservations' && (filteredData().length > 0 ? filteredData().map(item => (
                    <div key={item.id} className={`bg-white p-5 rounded-[2.5rem] border-l-4 shadow-sm flex justify-between items-center animate-in fade-in text-left cursor-pointer hover:shadow-md transition-shadow ${String(item.status)==='신청중'?'border-orange-500':'border-emerald-500'}`} onClick={() => isAdmin && goToForm('reservations', item)}>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-slate-300 mb-1">{formatDate(item.date, true)}</p>
                        <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                          {String(item.customerName)}님 
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${String(item.status)==='신청중'?'bg-orange-50 text-orange-600':'bg-emerald-50 text-emerald-600'}`}>
                            {String(item.status)}
                          </span>
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold mt-1 truncate">{String(item.menuName)}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-200"/>
                    </div>
                  )) : <div className="text-center py-20 text-slate-300 font-bold">목록이 비었습니다.</div>)}

                  {activeTab === 'customers' && filteredData().map(item => (
                    <div key={item.id} className="bg-white p-4 rounded-[2rem] border shadow-sm flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => goToForm('customers', item)}>
                      <div className="flex items-center gap-4 text-left">
                        <div className={`w-10 h-10 ${String(item.sex) === '여' ? 'bg-rose-400' : 'bg-blue-500'} text-white rounded-xl flex items-center justify-center font-black shadow-sm shrink-0`}>
                          {String(item.name).charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-black text-slate-800 text-sm">{String(item.name)}</p>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-md ${String(item.sex) === '여' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>{String(item.sex)}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold">{String(item.phone)}</p>
                        </div>
                      </div>
                      <Edit3 className="w-4 h-4 text-slate-300"/>
                    </div>
                  ))}
                  
                  {activeTab === 'menus' && <div className="grid grid-cols-2 gap-4 pb-10">
                    {filteredData().map(item => (
                      <div key={item.id} className="bg-white rounded-[2rem] border shadow-sm overflow-hidden flex flex-col transition-all active:scale-95 cursor-pointer" onClick={() => goToForm('menus', item)}>
                        <div className="h-32 w-full bg-slate-100">
                          <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between text-left">
                          <p className="font-black text-[11px] truncate">{String(item.name)}</p>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-orange-600 text-xs font-black">{formatPrice(item.price)}</p>
                            <Edit3 className="w-3 h-3 text-slate-300"/>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>}

                  {activeTab === 'sales' && filteredData().map(item => (
                    <div key={item.id} className="bg-white p-4 rounded-3xl border shadow-sm flex justify-between items-center hover:bg-slate-50 cursor-pointer" onClick={() => goToForm('sales', item)}>
                      <div className="text-left">
                        <p className="text-[10px] text-slate-400 font-black mb-1">{formatDate(item.date)}</p>
                        <h3 className="font-bold text-slate-800 text-sm">{String(item.customerName)}님</h3>
                        <p className="text-[10px] text-slate-400 truncate">{String(item.item)}</p>
                      </div>
                      <div className="text-right flex items-center gap-3">
                        <p className="font-black text-emerald-600 text-sm">{formatPrice(item.amount)}</p>
                        <ChevronRight className="w-4 h-4 text-slate-200"/>
                      </div>
                    </div>
                  ))}
                </div>
              ) : calendarViewMode === 'weekly' ? (
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-50 animate-in zoom-in-95 overflow-hidden flex flex-col h-[580px]">
                  <div className="bg-emerald-50 p-4 flex justify-between items-center border-b border-emerald-100">
                    <button onClick={() => { const d = new Date(currentCalendarDate); d.setDate(d.getDate() - 7); setCurrentCalendarDate(d); }} className="p-2 bg-white rounded-full text-emerald-600 shadow-sm active:scale-90 transition-all"><ChevronLeft className="w-4 h-4"/></button>
                    <div className="text-center">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Weekly Schedule</p>
                      <h4 className="font-black text-sm text-slate-800">{currentCalendarDate.getFullYear()}년 {currentCalendarDate.getMonth() + 1}월</h4>
                    </div>
                    <button onClick={() => { const d = new Date(currentCalendarDate); d.setDate(d.getDate() + 7); setCurrentCalendarDate(d); }} className="p-2 bg-white rounded-full text-emerald-600 shadow-sm active:scale-90 transition-all"><ChevronRight className="w-4 h-4"/></button>
                  </div>
                  <div className="flex-1 overflow-y-auto no-scrollbar bg-white">{renderWeeklyTimeline()}</div>
                </div>
              ) : (
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-50 animate-in zoom-in-95 overflow-hidden flex flex-col h-[580px]">
                  <div className="bg-emerald-50 p-4 flex justify-between items-center border-b border-emerald-100">
                    <button onClick={() => { const d = new Date(currentCalendarDate); d.setMonth(d.getMonth() - 1); setCurrentCalendarDate(d); }} className="p-2 bg-white rounded-full text-emerald-600 shadow-sm active:scale-90 transition-all"><ChevronLeft className="w-4 h-4"/></button>
                    <div className="text-center">
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Monthly Overview</p>
                      <h4 className="font-black text-sm text-slate-800">{currentCalendarDate.getFullYear()}년 {currentCalendarDate.getMonth() + 1}월</h4>
                    </div>
                    <button onClick={() => { const d = new Date(currentCalendarDate); d.setMonth(d.getMonth() + 1); setCurrentCalendarDate(d); }} className="p-2 bg-white rounded-full text-emerald-600 shadow-sm active:scale-90 transition-all"><ChevronRight className="w-4 h-4"/></button>
                  </div>
                  <div className="grid grid-cols-7 text-[10px] font-black p-2 text-slate-300 text-center">
                    {['일','월','화','수','목','금','토'].map((d,idx) => <span key={d} className={idx===0?'text-rose-400':idx===6?'text-blue-400':''}>{d}</span>)}
                  </div>
                  <div className="grid grid-cols-7 border-t border-slate-50 flex-1">{renderMonthlyGrid()}</div>
                </div>
              )}
            </div>
          ) : view === 'form' ? (
            <div className="p-6 space-y-5 animate-in zoom-in-95 pb-32">
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => setView('list')} className="p-1 bg-white rounded-xl border shadow-sm text-slate-400 hover:text-slate-600"><ChevronLeft className="w-5 h-5"/></button>
                <h3 className="font-black text-slate-800">{formData.id ? '상세 관리' : '신규 등록'}</h3>
              </div>
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border space-y-6 text-left">
                
                {activeTab === 'reservations' ? (
                  <div className="space-y-6">
                    {isAdmin && !formData.id && (
                      <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-4">
                        <h4 className="text-xs font-black text-emerald-700 flex items-center gap-2">
                          <UserPlus className="w-4 h-4"/> 1단계: 고객 선택
                        </h4>
                        <div className="relative">
                          <Search className="absolute left-3 top-2.5 w-3 h-3 text-emerald-400"/>
                          <input className="w-full pl-8 pr-4 py-2 bg-white rounded-xl text-[11px] font-bold outline-none border border-emerald-200" placeholder="고객 이름 또는 번호 검색..." value={customerSearchForResv} onChange={(e) => setCustomerSearchForResv(e.target.value)} />
                        </div>
                        {customerSearchForResv && (
                          <div className="max-h-40 overflow-y-auto space-y-2 bg-white rounded-xl border border-emerald-100 p-2 shadow-inner">
                            {customers.filter(c => c.name.includes(customerSearchForResv) || c.phone.includes(customerSearchForResv)).map(c => (
                                <button key={c.id} onClick={() => selectCustomerForReservation(c)} className="w-full flex items-center justify-between p-2 hover:bg-emerald-50 rounded-lg transition-colors border-b last:border-0 border-slate-50">
                                  <div className="text-left"><p className="text-[11px] font-black text-slate-800">{c.name}</p><p className="text-[9px] text-slate-400 font-bold">{c.phone}</p></div>
                                  <UserPlus className="w-3 h-3 text-emerald-500"/>
                                </button>
                              ))
                            }
                          </div>
                        )}
                        {formData.customerPhone ? (
                          <div className="p-3 bg-emerald-500 rounded-xl text-white flex items-center justify-between shadow-sm animate-in slide-in-from-top-2">
                             <div className="text-left"><p className="text-[8px] font-bold opacity-80 uppercase">Selected Customer</p><p className="text-sm font-black text-white">{formData.customerName} ({formData.customerPhone})</p></div>
                             <CheckCircle className="w-5 h-5"/>
                          </div>
                        ) : <p className="text-[10px] text-slate-400 font-bold italic text-center">목록에서 고객을 선택하세요.</p>}
                      </div>
                    )}

                    {(formData.customerPhone || formData.id) && (
                      <div className="animate-in fade-in slide-in-from-top-4 space-y-6">
                        {formData.id && isAdmin && (
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                             <h4 className="text-[10px] font-black text-slate-400 mb-3 uppercase tracking-tighter">현재 예약 상세</h4>
                             <div className="space-y-2">
                               <div className="flex justify-between items-center"><span className="text-[11px] text-slate-400 font-bold">예약자</span><span className="text-sm font-black text-slate-800">{String(formData.customerName)}</span></div>
                               <div className="flex justify-between items-start gap-4"><span className="text-[11px] text-slate-400 font-bold shrink-0">주문 메뉴</span><span className="text-sm font-bold text-emerald-600 text-right leading-snug">{String(formData.menuName)}</span></div>
                               <div className="flex justify-between items-center"><span className="text-[11px] text-slate-400 font-bold">예약 일시</span><span className="text-sm font-bold text-slate-800">{formatDate(formData.date, true)}</span></div>
                               <div className="pt-2 border-t border-slate-200">
                                 <p className="text-[11px] text-slate-400 font-bold mb-1">상태 변경</p>
                                 <select className="w-full p-3 bg-white rounded-xl border border-slate-200 text-sm font-black outline-none" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                                   <option value="신청중">신청중</option>
                                   <option value="예약확정">예약확정 (접수)</option>
                                   <option value="예약 불가">예약 불가</option>
                                   <option value="취소">취소됨</option>
                                 </select>
                               </div>
                             </div>
                          </div>
                        )}
                        <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">방문 날짜</label><input type="date" min={todayStr} className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none border-none shadow-inner text-slate-800" value={formData.selectedDay || ''} onChange={e => setFormData({...formData, selectedDay: e.target.value})} /></div>
                        <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">시간 (20:00 마감)</label><div className="grid grid-cols-4 gap-2">{getTimeSlots().map(t => (<button key={t} onClick={() => setFormData({...formData, selectedTime: t})} className={`py-2 rounded-xl text-[11px] font-black transition-all ${formData.selectedTime === t ? 'bg-emerald-600 text-white shadow-md scale-105' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{t}</button>))}</div></div>
                        <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">인원</label><div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl shadow-inner"><span className="font-black text-sm text-slate-800">{formData.peopleCount}명</span><div className="flex gap-2"><button onClick={() => setFormData({...formData, peopleCount: Math.max(1, (formData.peopleCount || 0) - 1)})} className="w-8 h-8 bg-white rounded-full border flex items-center justify-center text-slate-400 hover:text-emerald-600"><Minus className="w-4 h-4"/></button><button onClick={() => setFormData({...formData, peopleCount: (formData.peopleCount || 0) + 1})} className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-sm"><Plus className="w-4 h-4"/></button></div></div></div>
                        <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">메뉴 (수량 선택)</label><div className="space-y-2">{menus.filter(m => m.isActive).map(m => (<div key={m.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl shadow-sm"><div className="w-10 h-10 bg-white rounded-lg overflow-hidden shrink-0"><SmartImage src={m.image} alt={m.name} className="w-full h-full object-cover" /></div><div className="flex-1 text-left"><p className="text-[11px] font-black text-slate-800 line-clamp-1">{String(m.name)}</p></div><div className="flex items-center gap-2 shrink-0"><button onClick={() => updateBasket(m.name, -1)} className="w-6 h-6 border bg-white rounded active:scale-90 text-slate-400 flex items-center justify-center"><Minus className="w-3 h-3"/></button><span className="text-xs font-black w-4 text-center text-slate-800">{formData.menuBasket?.[m.name] || 0}</span><button onClick={() => updateBasket(m.name, 1)} className="w-6 h-6 bg-orange-500 text-white rounded active:scale-90 flex items-center justify-center"><Plus className="w-3 h-3"/></button></div></div>))}</div></div>
                      </div>
                    )}
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">기타 요청사항</label><textarea className="w-full p-4 bg-slate-50 rounded-2xl outline-none text-xs h-20 shadow-inner resize-none font-medium" placeholder="알러지나 특별히 요청하실 내용을 적어주세요." value={formData.note || ''} onChange={e => setFormData({...formData, note: e.target.value})} /></div>
                  </div>
                ) : activeTab === 'customers' ? (
                  <div className="space-y-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">이름</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.name || ''} placeholder="이름" onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">전화번호</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.phone || ''} placeholder="010-0000-0000" onChange={e => setFormData({...formData, phone: formatPhoneNumber(e.target.value)})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">성별</label><div className="flex gap-2">{['남', '여'].map(g => (<button key={g} onClick={() => setFormData({...formData, sex: g})} className={`flex-1 py-4 rounded-2xl font-black transition-all ${formData.sex === g ? (g === '여' ? 'bg-rose-500 text-white shadow-md' : 'bg-blue-600 text-white shadow-md') : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{g}성</button>))}</div></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">주소</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.address || ''} placeholder="배달 시 사용할 주소" onChange={e => setFormData({...formData, address: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">특이사항</label><textarea className="w-full p-4 bg-slate-50 rounded-2xl outline-none text-xs h-20 shadow-inner resize-none font-medium" value={formData.etc || ''} placeholder="단골 정보 및 취향 메모" onChange={e => setFormData({...formData, etc: e.target.value})} /></div>
                  </div>
                ) : activeTab === 'menus' ? (
                  <div className="space-y-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">메뉴명</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.name || ''} placeholder="메뉴명" onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">가격</label><input type="number" className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.price || ''} placeholder="가격(숫자만)" onChange={e => setFormData({...formData, price: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">카테고리</label><input className="w-full p-4 bg-slate-50 rounded-2xl outline-none shadow-inner font-medium" value={formData.category || ''} placeholder="식사/안주/주류 등" onChange={e => setFormData({...formData, category: e.target.value})} /></div>
                    <label className="flex items-center gap-2 p-4 bg-slate-50 rounded-2xl shadow-inner cursor-pointer"><input type="checkbox" checked={formData.isActive !== false} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-4 h-4 rounded accent-emerald-600" /> <span className="text-xs font-bold text-slate-800">현재 판매 중인 메뉴</span></label>
                  </div>
                ) : activeTab === 'sales' ? (
                  <div className="space-y-4">
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">판매 날짜</label><input type="date" className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.date || ''} onChange={e => setFormData({...formData, date: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">고객명</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.customerName || ''} placeholder="고객명" onChange={e => setFormData({...formData, customerName: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">품목/내용</label><input className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.item || ''} placeholder="판매 품목" onChange={e => setFormData({...formData, item: e.target.value})} /></div>
                    <div className="space-y-1"><label className="text-[10px] font-black text-slate-400 ml-2 uppercase">금액</label><input type="number" className="w-full p-4 bg-slate-50 rounded-2xl font-bold outline-none shadow-inner" value={formData.amount || ''} placeholder="최종 결제 금액" onChange={e => setFormData({...formData, amount: e.target.value})} /></div>
                  </div>
                ) : null}
                
                <div className="space-y-2 pt-4">
                  <button onClick={handleSaveData} disabled={isActionLoading} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50">
                    <Save className="w-5 h-5"/> 
                    {activeTab === 'customers' && !formData.id ? '신규고객 등록하기' : 
                     activeTab === 'reservations' && !formData.id ? '예약 신청하기' : '저장하기'}
                  </button>
                  {formData.id && isAdmin && (
                    <button onClick={() => handleDeleteData(activeTab, formData.id)} className="w-full py-4 bg-red-50 text-red-500 rounded-2xl font-black border border-red-100 mt-2 active:scale-95 transition-all text-sm">
                      삭제하기
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* 하단 내비바 */}
        <div className="absolute bottom-0 w-full h-20 bg-white/95 backdrop-blur-md border-t flex justify-around items-center pb-6 z-30 px-2 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
           <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 transition-all ${view==='dashboard'?'text-emerald-600 font-black scale-110':'text-slate-300'}`}>
             <Home className="w-5 h-5"/><span className="text-[8px] uppercase tracking-tighter">Home</span>
           </button>
           <button onClick={() => setShowShopInfo(true)} className="flex flex-col items-center gap-1 text-slate-300 hover:text-emerald-400 active:scale-110 transition-all">
             <MapPin className="w-5 h-5"/><span className="text-[8px] uppercase tracking-tighter">Store</span>
           </button>
           <button onClick={() => { handleTabChange('reservations'); setView('list'); }} className={`flex flex-col items-center gap-1 transition-all ${view==='list'&&activeTab==='reservations'?'text-emerald-600 font-black scale-110':'text-slate-300'}`}>
             <CalendarDays className="w-5 h-5"/><span className="text-[8px] uppercase tracking-tighter">Resv</span>
           </button>
        </div>
        
        {(isGlobalLoading || isActionLoading) && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-[150]">
            <div className="bg-white p-4 rounded-3xl shadow-xl border flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-600"/>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Processing...</span>
            </div>
          </div>
        )}
        {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg(null)} />}
      </div>
    </div>
  );
};

// --- 메인 App ---
export default function App() {
  const [data, setData] = useState({ customers: [], menus: [], reservations: [], sales: [] });
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);

  const fetchAllData = useCallback(async (showLoading = true) => {
    if (showLoading) setIsGlobalLoading(true);
    const getHeaders = () => ({ Authorization: `Bearer ${DEFAULT_CONFIG.apiKey}`, 'Content-Type': 'application/json' });
    try {
      const get = async (tid) => {
        const res = await fetch(`https://api.airtable.com/v0/${DEFAULT_CONFIG.baseId}/${tid}`, { headers: getHeaders() });
        const d = await res.json();
        return d.records || [];
      };
      const [c, m, r, s] = await Promise.all([ 
        get(DEFAULT_CONFIG.customerTableId), 
        get(DEFAULT_CONFIG.menuTableId), 
        get(DEFAULT_CONFIG.reservationTableId), 
        get(DEFAULT_CONFIG.salesTableId) 
      ]);
      setData({
        customers: c.map(v => ({ id: v.id, name: v.fields.Name || "", phone: v.fields.Phone || "", sex: v.fields.Sex || "남", address: v.fields.Address || "", etc: v.fields.Etc || "" })),
        menus: m.map(v => ({ id: v.id, name: v.fields.Name || "", price: v.fields.Price || 0, category: v.fields.Category || "", isActive: v.fields.IsActive!==false, image: v.fields.Image?.[0]?.url })),
        reservations: r.map(v => ({ id: v.id, date: v.fields.Date || "", status: v.fields.Status || "신청중", customerName: v.fields.CustomerName || "", customerPhone: v.fields.CustomerPhone || "", note: v.fields.Note || "", menuName: v.fields.MenuName || "" })),
        sales: s.map(v => ({ id: v.id, date: v.fields.Date || "", customerName: v.fields.CustomerName || "", amount: v.fields.Amount || 0, item: v.fields.Item || "" }))
      });
    } catch(e) { 
      console.error("Airtable 연동 오류:", e); 
    } finally { 
      setIsGlobalLoading(false); 
    }
  }, []);

  useEffect(() => { 
    fetchAllData(); 
    const interval = setInterval(() => fetchAllData(false), 5000); // 5초마다 실시간 업데이트
    return () => clearInterval(interval); 
  }, [fetchAllData]);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 lg:p-10 font-sans text-slate-800">
      <div className="max-w-7xl w-full">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">{SHOP_INFO.name}</h1>
          <p className="text-slate-500 font-bold flex items-center justify-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500"/> 실시간 통합 관리 시스템</p>
        </header>
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-20 items-center justify-center animate-in fade-in duration-700">
          {/* 사장님 폰 */}
          <StoreAppInstance initialMode="admin" deviceLabel="사장님 전용 관리폰" data={data} onRefresh={fetchAllData} isGlobalLoading={isGlobalLoading} />
          
          {/* 고객 폰 */}
          <StoreAppInstance initialMode="customer" deviceLabel="단골 고객용 예약폰" data={data} onRefresh={fetchAllData} isGlobalLoading={isGlobalLoading} />
        </div>
      </div>
    </div>
  );
}