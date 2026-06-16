import { useState, useRef, useEffect } from 'react'
import './index.css'
import PrivacyPolicy from './PrivacyPolicy'
import Terms from './Terms'

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001/api";

function App() {
  const [step, setStep] = useState(1); 
  const [subStep, setSubStep] = useState<'analysis' | 'chat'>('analysis'); 
  const [name, setName] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [hour, setHour] = useState('12');
  const [minute, setMinute] = useState('00');
  const [gender, setGender] = useState('');
  const [birthLocation, setBirthLocation] = useState('');

  const [partnerName, setPartnerName] = useState('');
  const [partnerYear, setPartnerYear] = useState('');
  const [partnerMonth, setPartnerMonth] = useState('');
  const [partnerDay, setPartnerDay] = useState('');
  const [partnerHour, setPartnerHour] = useState('12');
  const [partnerMinute, setPartnerMinute] = useState('0');
  const [partnerGender, setPartnerGender] = useState('');
  const [partnerLocation, setPartnerLocation] = useState('');
  const [relationshipType, setRelationshipType] = useState('연인');
  const [showPartnerInput, setShowPartnerInput] = useState(false);

  const [sajuData, setSajuData] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [analysisContent, setAnalysisContent] = useState('');
  const [compatibilityScore, setCompatibilityScore] = useState<number | null>(null);
  const [impression, setImpression] = useState('');
  const [chat, setChat] = useState<{role: string, text: string}[]>([]);
  const [input, setInput] = useState('');
  const [randomMsg, setRandomMsg] = useState('궁금한 게 또 있어?');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const categories = ["오늘의 사주", "2026 병오년 신년운세", "토정비결", "재물운", "애정운", "띠별운세", "궁합", "이달의 운세", "나의 평생운세"];
  const randomQuestions = ["올해 재물운이 더 궁금해?", "밤기술 사주도 봐줄까? 후후", "너랑 잘 맞는 띠가 누굴까?", "궁금한 건 참지 말고 물어봐!"];

  const renderAnalysis = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <br key={i} />;
      if (/^\[▶/.test(trimmed) || /^\*\*/.test(trimmed)) {
        const clean = trimmed.replace(/^\*\*|\*\*$/g, '').replace(/^#+\s*/, '');
        return <span key={i} className="analysis-heading">{clean}</span>;
      }
      return <span key={i} className="analysis-body">{trimmed}</span>;
    });
  };

  const getWeather = (score: number) => {
    if (score <= 20) return { emoji: '⛈️', label: '폭풍우' };
    if (score <= 40) return { emoji: '🌧️', label: '비' };
    if (score <= 60) return { emoji: '☁️', label: '흐림' };
    if (score <= 80) return { emoji: '🌤️', label: '맑음' };
    return { emoji: '☀️', label: '매우 맑음' };
  };

  const getSajuTime = (h: string) => {
    const hh = parseInt(h);
    if (hh >= 23 || hh < 1) return "자시(子時)";
    if (hh >= 1 && hh < 3) return "축시(丑時)";
    if (hh >= 3 && hh < 5) return "인시(寅時)";
    if (hh >= 5 && hh < 7) return "묘시(卯時)";
    if (hh >= 7 && hh < 9) return "진시(辰時)";
    if (hh >= 9 && hh < 11) return "사시(巳時)";
    if (hh >= 11 && hh < 13) return "오시(午時)";
    if (hh >= 13 && hh < 15) return "미시(未時)";
    if (hh >= 15 && hh < 17) return "신시(申時)";
    if (hh >= 17 && hh < 19) return "유시(酉時)";
    if (hh >= 19 && hh < 21) return "술시(戌時)";
    return "해시(亥時)";
  };

  useEffect(() => {
    if (subStep === 'chat') chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, subStep, isTyping]);

  useEffect(() => {
    if (step === 3 || step === 4) {
      const interval = setInterval(() => {
        setRandomMsg(randomQuestions[Math.floor(Math.random() * randomQuestions.length)]);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [step]);

  // API 연동: 첫인상 평
  const handleAnalyze = async () => {
    const y = birthYear || '1990';
    const m = birthMonth || '4';
    const d = birthDay || '24';
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/impression`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year: y, month: m, day: d, hour, minute, gender, birthLocation, name })
      });
      const data = await res.json();
      setImpression(data.impression);
      setSajuData({ ...data.sajuData, gender, birthLocation, name });
      setStep(2);
    } catch (e) {
      alert("AI 연결에 실패했어!");
    } finally {
      setLoading(false);
    }
  };

  // API 연동: 카테고리 분석
  const selectCategory = async (cat: string) => {
    if (cat === "궁합" && !showPartnerInput) {
      setShowPartnerInput(true);
      return;
    }
    
    setLoading(true);
    let partnerData = null;
    if (cat === "궁합") {
      partnerData = { year: partnerYear, month: partnerMonth, day: partnerDay, hour: partnerHour, minute: partnerMinute, gender: partnerGender, birthLocation: partnerLocation, relationshipType, name: partnerName };
    }

    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sajuData, category: cat, partnerData })
      });
      const data = await res.json();
      setAnalysisContent(data.analysis);
      setSelectedCategory(cat);
      setCompatibilityScore(data.compatibilityScore ?? null);
      setSubStep('analysis');
      setStep(4);
      setShowPartnerInput(false);
    } catch (e) {
      alert("분석에 실패했어!");
    } finally {
      setLoading(false);
    }
  };

  // API 연동: 채팅
  const sendMessage = async () => {
    if (!input) return;
    const userMsg = input;
    setChat([...chat, { role: 'user', text: userMsg }]);
    setInput('');
    setSubStep('chat');
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sajuData, message: userMsg })
      });
      const data = await res.json();
      setIsTyping(false);
      setChat(prev => [...prev, { role: 'model', text: data.response }]);
    } catch (e) {
      setIsTyping(false);
      setChat(prev => [...prev, { role: 'model', text: "미안, 지금 기운이 좀 꼬였나 봐!" }]);
    }
  };

  return (
    <div className="pixel-container">
      {showPrivacy && <PrivacyPolicy onClose={() => setShowPrivacy(false)} />}
      {showTerms && <Terms onClose={() => setShowTerms(false)} />}
      {loading && <div className="loading-overlay"><span style={{fontSize:'2rem'}}>🐯</span></div>}
      
      {step === 1 && (
        <div className="step-1">
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <div className="hoi-character" style={{ fontSize: '3.5rem', marginBottom: '6px' }}>🐯</div>
            <h1 className="pixel-title" style={{ marginBottom: '4px' }}>십이신당</h1>
            <p style={{ fontSize: '1rem', color: '#6b7a99', margin: 0, fontFamily: 'Noto Sans KR, sans-serif', letterSpacing: '0.1em' }}>12지신이 봐주는 사주</p>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(240,180,41,0.25)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

            <div className="birth-row">
              <span className="birth-label">👤 이름</span>
              <input
                type="text"
                className="pixel-input birth-input"
                placeholder="예: 홍길동 (선택)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="birth-row">
              <span className="birth-label">📅 연도</span>
              <input
                type="number"
                className="pixel-input birth-input"
                placeholder="예: 1990"
                value={birthYear}
                min="1900" max="2099"
                onChange={(e) => setBirthYear(e.target.value)}
              />
            </div>

            <div className="birth-row">
              <span className="birth-label">🌙 월</span>
              <select className="pixel-input birth-input" value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)}>
                <option value="">월 선택</option>
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => <option key={m} value={m}>{m}월</option>)}
              </select>
            </div>

            <div className="birth-row">
              <span className="birth-label">☀️ 일</span>
              <select className="pixel-input birth-input" value={birthDay} onChange={(e) => setBirthDay(e.target.value)}>
                <option value="">일 선택</option>
                {Array.from({length: 31}, (_, i) => i+1).map(d => <option key={d} value={d}>{d}일</option>)}
              </select>
            </div>

            <div className="birth-row">
              <span className="birth-label">⚧ 성별</span>
              <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
                {['남성', '여성'].map(g => (
                  <button key={g} onClick={() => setGender(gender === g ? '' : g)} style={{
                    flex: 1, fontFamily: 'inherit', fontSize: '0.97rem', padding: '11px 0',
                    border: `1px solid ${gender === g ? 'rgba(139,92,246,0.7)' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '8px',
                    background: gender === g ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)',
                    color: gender === g ? '#c4b5fd' : '#6b7a99', cursor: 'pointer',
                    boxShadow: gender === g ? '0 0 12px rgba(139,92,246,0.25)' : 'none',
                    transition: 'all 0.15s'
                  }}>{g === '남성' ? '♂ 남성' : '♀ 여성'}</button>
                ))}
              </div>
            </div>

            <div className="birth-row">
              <span className="birth-label">📍 지역</span>
              <input
                type="text"
                className="pixel-input birth-input"
                placeholder="예: 서울, 부산, 미국 뉴욕"
                value={birthLocation}
                onChange={(e) => setBirthLocation(e.target.value)}
              />
            </div>

            <div style={{ fontSize: '0.9rem', color: '#6b7a99', padding: '6px 0', lineHeight: 1.6, fontFamily: 'Noto Sans KR, sans-serif' }}>
              💡 태어난 지역을 입력하면 진태양시 보정이 해석에 반영돼요
            </div>

            <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '10px' }}>
              <div style={{ fontSize: '0.97rem', color: '#a5b4fc', marginBottom: '8px' }}>⏰ 태어난 시각 <span style={{ color: '#6b7a99' }}>(모르면 12시 00분)</span></div>
              <div className="time-selector">
                <select className="pixel-input" style={{flex: 1}} value={hour} onChange={(e)=>setHour(e.target.value)}>
                  {Array.from({length: 24}, (_, i) => i).map(h => <option key={h} value={h}>{h}시</option>)}
                </select>
                <select className="pixel-input" style={{flex: 1}} value={minute} onChange={(e)=>setMinute(e.target.value)}>
                  {Array.from({length: 60}, (_, i) => i).map(m => <option key={m} value={m}>{String(m).padStart(2,'0')}분</option>)}
                </select>
              </div>
              <div style={{ fontSize: '0.55rem', color: '#f0b429', marginTop: '6px', textAlign: 'center', fontFamily: 'Noto Sans KR, sans-serif' }}>{getSajuTime(hour)}</div>
            </div>
          </div>

          <button className="pixel-button" style={{ background: 'linear-gradient(135deg, #059669, #0d9488)', fontSize: '1.05rem', boxShadow: '0 4px 24px rgba(5,150,105,0.4)' }} onClick={handleAnalyze}>
            🔮 사주 분석 시작!
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="step-2">
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <div className="hoi-character">🐯</div>
            <h2 className="pixel-title" style={{fontSize: '0.8rem', marginBottom: '4px'}}>호이의 첫인상 관상평</h2>
            <div style={{ fontSize: '0.82rem', color: '#6b7a99', fontFamily: 'Noto Sans KR, sans-serif' }}>
              {birthYear}년 {birthMonth}월 {birthDay}일 {hour}시 {String(minute).padStart(2,'0')}분생
            </div>
          </div>
          <div className="chat-box" style={{height: 'auto', minHeight: '200px'}}>
            <div className="scroll-area"><div className="analysis-text" style={{textAlign: 'center'}}>{impression}</div></div>
          </div>
          <button className="pixel-button" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }} onClick={()=>setStep(3)}>운세 더 보기 ▶</button>
        </div>
      )}

      {step === 3 && (
        <div className="step-3">
          {!showPartnerInput ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', gap: '10px' }}>
                <button className="back-btn" onClick={() => setStep(1)}>◀ 처음으로</button>
                <h2 className="pixel-title" style={{ fontSize: '0.75rem', margin: 0 }}>무엇이 궁금해?</h2>
              </div>
              <div className="category-grid">
                {categories.map(cat => (
                  <div key={cat} className="category-item" onClick={() => selectCategory(cat)}>
                    <span style={{fontSize: '1.2rem'}}>{cat === "궁합" ? "❤️" : "✨"}</span>{cat}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="partner-input">
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', gap: '10px' }}>
                <button className="back-btn" onClick={() => setShowPartnerInput(false)}>◀ 뒤로</button>
                <h2 className="pixel-title" style={{ fontSize: '0.75rem', margin: 0 }}>상대방의 사주</h2>
              </div>
              <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '0.97rem', color: '#a5b4fc', marginBottom: '8px' }}>💞 어떤 관계인가요?</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {['친구', '직장동료', '연인', '결혼'].map(type => (
                  <button
                    key={type}
                    onClick={() => setRelationshipType(type)}
                    style={{
                      fontFamily: 'inherit',
                      fontSize: '0.97rem',
                      padding: '10px',
                      border: `1px solid ${relationshipType === type ? 'rgba(236,72,153,0.7)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: '8px',
                      background: relationshipType === type ? 'rgba(236,72,153,0.18)' : 'rgba(255,255,255,0.04)',
                      color: relationshipType === type ? '#f9a8d4' : '#6b7a99',
                      cursor: 'pointer',
                      boxShadow: relationshipType === type ? '0 0 12px rgba(236,72,153,0.2)' : 'none',
                      transition: 'all 0.15s'
                    }}
                  >
                    {type === '친구' ? '👫 친구' : type === '직장동료' ? '💼 직장동료' : type === '연인' ? '❤️ 연인' : '💍 결혼'}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(236,72,153,0.25)', borderRadius: '14px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="birth-row">
                  <span className="birth-label">👤 이름</span>
                  <input type="text" className="pixel-input birth-input" placeholder="예: 김철수 (선택)" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
                </div>
                <div className="birth-row">
                  <span className="birth-label">📅 연도</span>
                  <input type="number" className="pixel-input birth-input" placeholder="예: 1995" value={partnerYear} min="1900" max="2099" onChange={(e) => setPartnerYear(e.target.value)} />
                </div>
                <div className="birth-row">
                  <span className="birth-label">🌙 월</span>
                  <select className="pixel-input birth-input" value={partnerMonth} onChange={(e) => setPartnerMonth(e.target.value)}>
                    <option value="">월 선택</option>
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => <option key={m} value={m}>{m}월</option>)}
                  </select>
                </div>
                <div className="birth-row">
                  <span className="birth-label">☀️ 일</span>
                  <select className="pixel-input birth-input" value={partnerDay} onChange={(e) => setPartnerDay(e.target.value)}>
                    <option value="">일 선택</option>
                    {Array.from({length: 31}, (_, i) => i+1).map(d => <option key={d} value={d}>{d}일</option>)}
                  </select>
                </div>
                <div className="birth-row">
                  <span className="birth-label">⚧ 성별</span>
                  <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
                    {['남성', '여성'].map(g => (
                      <button key={g} onClick={() => setPartnerGender(partnerGender === g ? '' : g)} style={{
                        flex: 1, fontFamily: 'inherit', fontSize: '0.97rem', padding: '11px 0',
                        border: `1px solid ${partnerGender === g ? 'rgba(236,72,153,0.7)' : 'rgba(255,255,255,0.1)'}`,
                        borderRadius: '8px',
                        background: partnerGender === g ? 'rgba(236,72,153,0.18)' : 'rgba(255,255,255,0.04)',
                        color: partnerGender === g ? '#f9a8d4' : '#6b7a99', cursor: 'pointer',
                        boxShadow: partnerGender === g ? '0 0 12px rgba(236,72,153,0.2)' : 'none',
                        transition: 'all 0.15s'
                      }}>{g === '남성' ? '♂ 남성' : '♀ 여성'}</button>
                    ))}
                  </div>
                </div>
                <div className="birth-row">
                  <span className="birth-label">📍 지역</span>
                  <input type="text" className="pixel-input birth-input" placeholder="예: 서울, 도쿄, 뉴욕" value={partnerLocation} onChange={(e) => setPartnerLocation(e.target.value)} />
                </div>
                <div style={{ borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '10px' }}>
                  <div style={{ fontSize: '0.97rem', color: '#a5b4fc', marginBottom: '8px' }}>⏰ 태어난 시각</div>
                  <div className="time-selector" style={{ marginTop: 0 }}>
                    <select className="pixel-input" style={{flex: 1}} value={partnerHour} onChange={(e) => setPartnerHour(e.target.value)}>
                      {Array.from({length: 24}, (_, i) => i).map(h => <option key={h} value={h}>{h}시</option>)}
                    </select>
                    <select className="pixel-input" style={{flex: 1}} value={partnerMinute} onChange={(e) => setPartnerMinute(e.target.value)}>
                      {Array.from({length: 60}, (_, i) => i).map(m => <option key={m} value={m}>{String(m).padStart(2,'0')}분</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <button className="pixel-button" style={{ background: 'linear-gradient(135deg, #be185d, #9d174d)', boxShadow: '0 4px 24px rgba(190,24,93,0.4)' }} onClick={() => selectCategory("궁합")}>❤️ 궁합 확인!</button>
            </div>
          )}
        </div>
      )}

      {step === 4 && (
        <div className="chat-window">
          <div style={{ fontSize: '0.95rem', color: '#6b7a99', textAlign: 'center', marginBottom: '6px', letterSpacing: '0.05em', fontFamily: 'Noto Sans KR, sans-serif' }}>
            🐯 {birthYear}년 {birthMonth}월 {birthDay}일 {hour}시 {String(minute).padStart(2,'0')}분생 · {selectedCategory}
          </div>
          <div className="nav-group">
            <button className="nav-btn" style={{ background: 'rgba(239,68,68,0.2)', borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5', flex: '0.4' }} onClick={()=>setStep(3)}>HOME</button>
            <button className={`nav-btn ${subStep === 'analysis' ? 'active' : ''}`} onClick={()=>setSubStep('analysis')}>ANALYSIS</button>
            <button className={`nav-btn ${subStep === 'chat' ? 'active' : ''}`} onClick={()=>setSubStep('chat')}>CHAT</button>
          </div>
          <div className="chat-box">
            <div className="scroll-area">
              {subStep === 'analysis' ? (
                <div className="analysis-text">
                  {selectedCategory === '오늘의 사주' && sajuData && (() => {
                    const score = sajuData.dailyScore;
                    const weather = getWeather(score);
                    return (
                      <div style={{ textAlign: 'center', marginBottom: '20px', padding: '16px', border: '1px solid rgba(240,180,41,0.3)', borderRadius: '14px', background: 'rgba(240,180,41,0.06)' }}>
                        <div style={{ fontSize: '2.2rem' }}>{weather.emoji}</div>
                        <div style={{ fontSize: '1rem', color: '#f0b429', marginTop: '8px', fontFamily: 'Noto Sans KR, sans-serif' }}>{weather.label}</div>
                        <div style={{ fontSize: '0.95rem', color: '#a8a0c8', marginTop: '4px', fontFamily: 'Noto Sans KR, sans-serif' }}>오늘의 운세 점수: <span style={{ color: '#34d399' }}>{score}점</span></div>
                      </div>
                    );
                  })()}

                  {selectedCategory === '궁합' && compatibilityScore !== null && (() => {
                    const s = compatibilityScore;
                    const heart = s >= 80 ? '💖' : s >= 60 ? '💕' : s >= 40 ? '💛' : s >= 20 ? '🩶' : '💔';
                    const label = s >= 80 ? '천생연분!' : s >= 60 ? '잘 맞는 편' : s >= 40 ? '보통 궁합' : s >= 20 ? '노력이 필요해' : '쉽지 않은 사이';
                    const barColor = s >= 80 ? '#f472b6' : s >= 60 ? '#f0b429' : s >= 40 ? '#a3e635' : s >= 20 ? '#38bdf8' : '#6b7a99';
                    return (
                      <div style={{ textAlign: 'center', marginBottom: '20px', padding: '16px', border: '1px solid rgba(236,72,153,0.3)', borderRadius: '14px', background: 'rgba(236,72,153,0.06)' }}>
                        <div style={{ fontSize: '2.2rem' }}>{heart}</div>
                        <div style={{ fontSize: '0.9rem', color: '#f472b6', marginTop: '8px', fontFamily: 'Noto Sans KR, sans-serif' }}>{label}</div>
                        <div style={{ fontSize: '0.85rem', color: '#a8a0c8', marginTop: '4px', marginBottom: '12px', fontFamily: 'Noto Sans KR, sans-serif' }}>
                          궁합 점수: <span style={{ color: barColor, fontSize: '0.85rem' }}>{s}점</span> / 100점
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', height: '8px', borderRadius: '99px', overflow: 'hidden' }}>
                          <div style={{ width: `${s}%`, height: '100%', background: `linear-gradient(90deg, ${barColor}99, ${barColor})`, borderRadius: '99px', transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                    );
                  })()}
                  {renderAnalysis(analysisContent)}
                </div>
              ) :
                <div className="chat-history">
                  {chat.map((msg, i) => (
                    <div key={i} className={`msg msg-${msg.role}`} style={{marginBottom: '15px'}}>
                      <span className="avatar" style={{fontSize: '0.8rem', display: 'block'}}>{msg.role === 'model' ? '🐯' : '👤'}</span>
                      <div className="chat-bubble-text" style={{background: msg.role === 'model' ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.07)', padding: '12px', border: `1px solid ${msg.role === 'model' ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '10px'}}>{msg.text}</div>
                    </div>
                  ))}
                  {isTyping && (
                    <div style={{marginBottom: '15px'}}>
                      <span style={{fontSize: '0.8rem', display: 'block'}}>🐯</span>
                      <div className="typing-bubble">
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              }
            </div>
            <div className="fixed-suggestion-area">
              <div className="hoi-face-large">🐯</div>
              <div className="hoi-suggestion-bubble">{randomMsg}</div>
            </div>
          </div>
          <div style={{display: 'flex', gap: '5px'}}>
            <input type="text" className="pixel-input" placeholder="궁금한 것을 물어보세요..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} style={{fontSize: '1rem'}} />
            <button className="pixel-button" style={{width: '70px', marginTop: '0', padding: '12px', fontSize: '1rem', background: 'linear-gradient(135deg, #059669, #0d9488)', boxShadow: '0 2px 12px rgba(5,150,105,0.4)'}} onClick={sendMessage}>전송</button>
          </div>
        </div>
      )}
      <div className="legal-footer">
        <span>© 2026 십이신당</span>
        <span className="legal-dot">·</span>
        <button className="legal-link" onClick={() => setShowTerms(true)}>이용약관</button>
        <span className="legal-dot">·</span>
        <button className="legal-link" onClick={() => setShowPrivacy(true)}>개인정보처리방침</button>
      </div>
    </div>
  )
}

export default App
