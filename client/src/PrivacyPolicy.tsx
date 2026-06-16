export default function PrivacyPolicy({ onClose }: { onClose: () => void }) {
  return (
    <div className="legal-overlay" onClick={onClose}>
      <div className="legal-modal" onClick={(e) => e.stopPropagation()}>
        <div className="legal-header">
          <h2 className="legal-title">개인정보처리방침</h2>
          <button className="legal-close" onClick={onClose}>✕</button>
        </div>
        <div className="legal-body">

          <p className="legal-date">시행일: 2026년 6월 16일</p>

          <p>십이신당(이하 "서비스")은 이용자의 개인정보를 중요하게 여기며, 「개인정보 보호법」 및 관련 법령을 준수합니다. 본 방침은 서비스 이용 과정에서 수집되는 개인정보의 처리 목적, 항목, 보유 기간 및 이용자의 권리를 안내합니다.</p>

          <h3>1. 수집하는 개인정보 항목 및 수집 방법</h3>
          <p>서비스는 사주 분석을 위해 이용자가 직접 입력하는 방식으로 다음 정보를 수집합니다.</p>
          <table className="legal-table">
            <thead>
              <tr><th>항목</th><th>필수/선택</th><th>수집 목적</th></tr>
            </thead>
            <tbody>
              <tr><td>이름</td><td>선택</td><td>AI 분석 결과 개인화</td></tr>
              <tr><td>생년월일 (연·월·일)</td><td>필수</td><td>사주 계산</td></tr>
              <tr><td>태어난 시각 (시·분)</td><td>선택</td><td>시주(時柱) 산출</td></tr>
              <tr><td>성별</td><td>선택</td><td>사주 해석 정확도 향상</td></tr>
              <tr><td>태어난 지역</td><td>선택</td><td>진태양시(眞太陽時) 보정</td></tr>
              <tr><td>접속 IP 주소, 접속 일시, 브라우저 정보</td><td>자동 수집</td><td>서비스 운영 및 장애 대응</td></tr>
            </tbody>
          </table>
          <p>※ 자동 수집 정보(IP 주소 등)는 서버 접속 로그를 통해 자동으로 생성·저장될 수 있습니다.</p>

          <h3>2. 개인정보의 처리 목적</h3>
          <ul>
            <li>사주 분석 결과 생성 및 AI 상담 서비스 제공</li>
            <li>서비스 운영 및 장애 대응 (접속 로그 한정)</li>
          </ul>
          <p>서비스는 이용자가 입력한 개인정보(이름, 생년월일, 성별, 지역)를 별도 데이터베이스에 저장하지 않으며, 분석 요청 처리 목적으로만 일시적으로 활용합니다.</p>

          <h3>3. 개인정보의 보유 및 이용 기간</h3>
          <table className="legal-table">
            <thead>
              <tr><th>항목</th><th>보유 기간</th></tr>
            </thead>
            <tbody>
              <tr><td>이름, 생년월일, 성별, 지역</td><td>분석 요청 처리 완료 후 즉시 파기. 서버에 저장되지 않음.</td></tr>
              <tr><td>서버 접속 로그 (IP, 일시)</td><td>최대 30일 후 자동 삭제</td></tr>
            </tbody>
          </table>

          <h3>4. 개인정보 처리 업무의 위탁</h3>
          <p>서비스는 원활한 운영을 위해 아래와 같이 개인정보 처리 업무를 위탁합니다. 수탁자는 위탁받은 업무 목적 외의 용도로 개인정보를 처리하지 않습니다.</p>
          <table className="legal-table">
            <thead>
              <tr><th>수탁자</th><th>위탁 업무</th><th>보유 및 이용 기간</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Google LLC</td>
                <td>AI 사주 분석 처리 (Gemini API)</td>
                <td>API 응답 완료 후 즉시 파기 (Google 개인정보처리방침 따름)</td>
              </tr>
              <tr>
                <td>Vercel Inc.</td>
                <td>프론트엔드 웹 호스팅</td>
                <td>서비스 이용 종료 시</td>
              </tr>
              <tr>
                <td>Render Inc.</td>
                <td>백엔드 서버 호스팅 및 운영</td>
                <td>서비스 이용 종료 시 (접속 로그 최대 30일)</td>
              </tr>
            </tbody>
          </table>
          <ul>
            <li>Google 개인정보처리방침: policies.google.com/privacy</li>
            <li>Vercel 개인정보처리방침: vercel.com/legal/privacy-policy</li>
            <li>Render 개인정보처리방침: render.com/privacy</li>
          </ul>

          <h3>5. 쿠키(Cookie) 및 광고 추적 기술의 사용</h3>
          <p>서비스는 광고 게재를 위해 제3자 광고 플랫폼(Google AdSense 등)의 쿠키 및 웹 비콘을 사용할 수 있습니다. 이를 통해 이용자의 관심사에 기반한 맞춤형 광고가 표시될 수 있습니다.</p>
          <ul>
            <li>쿠키 수집 거부: 브라우저 설정 → '쿠키 차단'으로 거부 가능 (일부 서비스 기능 제한될 수 있음)</li>
            <li>Google 광고 개인정보 설정: adssettings.google.com</li>
          </ul>

          <h3>6. 이용자의 권리와 행사 방법</h3>
          <p>이용자는 언제든지 다음 권리를 행사할 수 있습니다.</p>
          <ul>
            <li>개인정보 처리 현황 열람 요구</li>
            <li>개인정보 정정·삭제 요구</li>
            <li>개인정보 처리 정지 요구</li>
            <li>개인정보 처리 동의 철회</li>
          </ul>
          <p>서비스는 이용자가 입력한 개인정보를 별도 저장하지 않으므로, 브라우저 창을 닫으면 입력된 정보는 즉시 소멸됩니다. 서버 접속 로그 삭제 요청 등 권리 행사 문의는 아래 개인정보 보호책임자에게 연락해 주세요.</p>

          <h3>7. 개인정보 보호책임자</h3>
          <table className="legal-table">
            <tbody>
              <tr><td>서비스명</td><td>십이신당</td></tr>
              <tr><td>담당자</td><td>개인정보 보호책임자</td></tr>
              <tr><td>이메일</td><td>fodhddlek@gmail.com</td></tr>
              <tr><td>처리 기한</td><td>접수 후 10영업일 이내 처리</td></tr>
            </tbody>
          </table>
          <p>개인정보 침해 관련 신고·상담은 아래 기관에 문의하실 수 있습니다.</p>
          <ul>
            <li>개인정보보호위원회: privacy.go.kr / 국번없이 182</li>
            <li>한국인터넷진흥원 개인정보침해신고센터: kisa.or.kr / 국번없이 118</li>
            <li>대검찰청 사이버범죄수사단: 02-3480-3573</li>
            <li>경찰청 사이버안전국: cyberbureau.police.go.kr / 국번없이 182</li>
          </ul>

          <h3>8. 개인정보 처리방침 변경</h3>
          <p>본 방침은 법령·정책 변경 시 최소 7일 전 서비스 내 공지 후 개정됩니다. 중요한 변경의 경우 30일 전 공지합니다.</p>

          <p className="legal-date">공고일: 2026년 6월 16일 | 시행일: 2026년 6월 16일</p>

        </div>
      </div>
    </div>
  );
}
