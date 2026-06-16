const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { getSajuAnalysis, getCompatibilityScore, getCrossRelations } = require('./core_engine');
const { startChat } = require('./chat_engine');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
app.use(express.json());

// 디버깅용 미들웨어
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

/**
 * 1. 첫인상 평 생성 API
 */
app.post('/api/impression', async (req, res) => {
    try {
        const { year, month, day, hour, minute, gender, birthLocation, name } = req.body;
        console.log("Impression request:", { year, month, day, hour, minute, gender, birthLocation, name });

        const sajuData = getSajuAnalysis(year, month, day, hour, minute);

        if (sajuData.status === "error") {
            console.error("Saju Analysis Error:", sajuData.message);
            return res.status(400).json({ message: sajuData.message });
        }

        const nameNote = name ? `이름: ${name}` : '';
        const genderNote = gender ? `성별: ${gender}` : '성별: 미입력';
        const locationNote = birthLocation ? `태어난 지역: ${birthLocation} (진태양시 보정 참고용 — 지역 특성·문화·사투리 언급 절대 금지)` : '';
        const infoLine = [nameNote, genderNote, locationNote].filter(Boolean).join(', ');

        const prompt = `너는 12지신 호랑이 캐릭터 '호이'야. 아래 사주 정보를 가진 사용자의 '첫인상 이미지 평'을 짧고 강렬하게 해줘.
        반드시 존댓말을 사용하고, 친근하면서도 품격 있게 대해줘.${name ? ` 이름(${name})을 자연스럽게 한두 번 불러주며 친근감을 더해줘.` : ''} 마지막엔 "더 자세히 볼까요?" 같은 멘트로 끝내줘.
        주의: 태어난 지역은 시간 보정 목적으로만 내부 참고하고, 분석 내용에 지역명이나 지역 특성을 절대 언급하지 마세요.
        [사주정보] 일주: ${sajuData.data.pillars.day}, 오행: ${JSON.stringify(sajuData.data.elements)}, ${infoLine}`;

        const response = await startChat(sajuData, prompt);
        res.json({ impression: response, sajuData });
    } catch (error) {
        console.error("Impression API internal error:", error);
        res.status(500).json({ message: "서버 내부 오류 발생" });
    }
});

/**
 * 2. 카테고리별 분석 API
 */
app.post('/api/analyze', async (req, res) => {
    try {
        const { sajuData, category, partnerData } = req.body;
        
        if (!sajuData || !sajuData.data) {
            console.error("Missing sajuData in analyze request");
            return res.status(400).json({ message: "사주 데이터가 누락되었습니다." });
        }

        const myName = sajuData.name || '';
        const myGender = sajuData.gender || '미입력';
        const myLocation = sajuData.birthLocation || '미입력';
        const nameInstruction = myName ? ` 이름(${myName})을 자연스럽게 한두 번 불러주며 친근감을 더해줘.` : '';

        let prompt;

        if (category === "나의 평생운세") {
            prompt = `너는 12지신 호랑이 캐릭터 '호이'야. 사용자의 평생운세를 사주학적으로 깊이 있게 분석해줘.
반드시 존댓말을 사용하고, 친근하면서도 품격 있게 대해줘.${nameInstruction}
가독성을 위해 소제목을 [▶ ] 형식으로 달고, 문단 사이를 확실히 띄워줘.
각 항목마다 실생활에서 실제로 일어날 법한 구체적인 상황 예시를 꼭 포함해줘.
주의: 태어난 지역(${myLocation})은 진태양시 보정 참고용이며, 분석 내용에 지역명·지역 특성·지역 문화를 절대 언급하지 마세요.

[사용자 정보] ${myName ? `이름: ${myName}, ` : ''}성별: ${myGender}
[사용자 사주] 일주: ${sajuData.data.pillars.day}, 오행: ${JSON.stringify(sajuData.data.elements)}, 해석: ${sajuData.data.interpretation}

아래 항목들을 차례로 분석해줘:

[▶ 1. 타고난 기질과 평생 운의 흐름]
이 사람이 태어날 때부터 가지고 나온 기본 기질과, 평생 운세의 전체적인 방향성을 설명해줘. 어떤 분야에서 두각을 나타내고, 어떤 부분을 평생 숙제로 안고 가는지 구체적 예시와 함께.

[▶ 2. 초년운 (0~30세)]
어린 시절부터 청년기까지의 운의 흐름을 분석해줘. 가정환경, 학업, 첫 사회 진출의 특징과 이 시기에 어떤 경험을 하기 쉬운지 실생활 예시를 들어 설명해줘. 이 시기를 잘 보내기 위한 조언도 포함해줘.

[▶ 3. 중년운 (30~60세)]
사회적으로 가장 활발하게 활동하는 시기의 운을 분석해줘. 직업운, 재물운, 가정운이 어떻게 펼쳐지는지, 이 시기의 최대 기회와 위기는 무엇인지 구체적인 상황 예시와 함께 설명해줘. 중년을 잘 보내기 위한 핵심 조언도 포함해줘.

[▶ 4. 말년운 (60세 이후)]
인생 후반부의 운을 분석해줘. 건강운, 자녀와의 관계, 노년의 삶의 질, 어떤 환경에서 가장 편안하고 행복하게 지낼 수 있는지 따뜻하고 구체적으로 설명해줘. 말년을 풍요롭게 보내기 위한 조언도 포함해줘.

[▶ 5. 평생 재물운]
타고난 재물복과 돈과의 관계를 분석해줘. 어떤 방식으로 돈을 버는 게 잘 맞는지, 어떤 투자나 지출 패턴을 조심해야 하는지 실생활 예시와 함께.

[▶ 6. 평생 건강운]
사주에서 보이는 건강상 주의할 부분과 타고난 체질을 분석해줘. 어떤 질환이나 건강 문제에 주의해야 하는지, 건강을 지키기 위한 생활 습관 조언도 포함해줘.

[▶ 7. 호이의 한마디]
이 사람의 평생 운세를 한 문장으로 표현하고, 가장 중요한 인생 조언을 따뜻하고 진심 어린 말로 마무리해줘.`;

        } else {
            prompt = `사용자의 '${category}'에 대해 사주학적으로 분석해줘.
        반드시 존댓말을 사용하고, 친근하면서도 품격 있게 대해줘.${nameInstruction}
        가독성을 위해 소제목을 [▶ ] 형식으로 달고, 문단 사이를 확실히 띄워줘.
        중요: 각 항목을 설명할 때 반드시 실생활에서 일어날 법한 구체적인 상황 예시를 포함해줘.
        "예를 들어 직장에서 ~한 상황이 생길 수 있어요", "~할 때 ~하게 행동하는 경향이 있어요" 처럼
        읽는 사람이 '아, 맞아!' 하고 공감할 수 있는 예시여야 해.
        주의: 태어난 지역(${myLocation})은 진태양시 보정 참고용이며, 분석 내용에 지역명·지역 특성·지역 문화를 절대 언급하지 마세요.
        [사용자 정보] ${myName ? `이름: ${myName}, ` : ''}성별: ${myGender}
        [사용자 사주] 일주: ${sajuData.data.pillars.day}, 해석: ${sajuData.data.interpretation}`;
        }

        let compatibilityScore = null;
        if (category === "궁합" && partnerData) {
            const partnerSaju = getSajuAnalysis(partnerData.year, partnerData.month, partnerData.day, partnerData.hour, partnerData.minute);
            if (partnerSaju.status === "success") {
                compatibilityScore = getCompatibilityScore(sajuData, partnerSaju);
                const cross = getCrossRelations(sajuData, partnerSaju);
                const pd1 = sajuData.data.pillarDetails;
                const pd2 = partnerSaju.data.pillarDetails;
                const relType = partnerData.relationshipType || '연인';
                const myName2 = sajuData.name || '';
                const myGender2 = sajuData.gender || '미입력';
                const myLocation2 = sajuData.birthLocation || '미입력';
                const partnerName2 = partnerData.name || '';
                const partnerGender = partnerData.gender || '미입력';
                const partnerLocation2 = partnerData.birthLocation || '미입력';

                const elStr = (el) => Object.entries(el).filter(([,v])=>v>0).map(([k,v])=>`${k}${v}`).join(' ');

                const relQuestions = {
                    '친구': `
[▶ 5. 우정 궁합]
두 사람의 우정은 어떤 색깔인가요? 사주를 바탕으로 함께 있을 때 편한지, 서로 자극이 되는지, 아니면 갈등이 생길 수 있는지 분석해주세요.
예를 들어 "충 관계로 인해 사소한 대화 중에도 서로 의견 충돌이 잦을 수 있어요. 친구가 내 말을 자른다고 느낄 때 감정 쌓이지 않게 바로 표현하는 습관이 필요해요" 같은 실제 상황 예시를 꼭 포함해주세요.

[▶ 6. 함께하면 좋은 것 & 주의할 상황]
이 두 사람이 함께하면 시너지가 나는 활동이나 상황, 반대로 갈등이 생기기 쉬운 상황을 구체적으로 알려주세요.

[▶ 7. 오래 좋은 친구로 지내기 위한 조언]
사주학적 근거를 바탕으로 이 우정을 오래 유지하는 데 가장 중요한 포인트 3가지를 실생활 예시와 함께 알려주세요.`,

                    '직장동료': `
[▶ 5. 업무 스타일 궁합]
두 사람의 일하는 방식, 의사결정 스타일, 소통 방식이 어떻게 다른지 사주를 바탕으로 분석해주세요.
예를 들어 "목 기운이 강한 분은 추진력이 강해 빠른 결정을 선호하는데, 토 기운이 강한 상대방은 신중하게 검토하는 편이라 회의 중 속도 차이로 답답함을 느낄 수 있어요" 같은 구체적인 직장 상황 예시를 꼭 포함해주세요.

[▶ 6. 협업 시 갈등 포인트 & 해결법]
함께 프로젝트를 할 때 생길 수 있는 갈등 상황과 그 해결 방법을 구체적인 예시로 알려주세요.

[▶ 7. 좋은 직장 관계 유지 조언]
사주학적으로 이 두 사람이 좋은 직장 동료 관계를 유지하는 데 가장 중요한 3가지 포인트를 실생활 예시와 함께 알려주세요.`,

                    '연인': `
[▶ 5. 연애 궁합]
두 사람의 연애 스타일, 감정 표현 방식, 사랑하는 방식이 얼마나 맞는지 분석해주세요.
예를 들어 "화 기운이 강한 분은 애정 표현이 직접적이고 빈번한데, 금 기운이 강한 상대방은 말보다 행동으로 표현하는 편이라 '나를 사랑하긴 하나?' 라는 의심이 생길 수 있어요" 같은 실제 연애 상황 예시를 꼭 포함해주세요.

[▶ 6. 갈등 포인트 & 극복 방법]
이 두 사람이 연애 중 가장 자주 부딪힐 수 있는 상황과 그 해결 방법을 구체적으로 알려주세요.

[▶ 7. 오래 사랑하기 위한 조언]
사주학적으로 이 커플이 오래 행복하게 연애하기 위한 핵심 조언 3가지를 실생활 예시와 함께 알려주세요.

[▶ 8. 🔒 속궁합 (프리미엄 전용)]
두 사람의 일간과 오행 특성을 바탕으로 침실에서의 궁합을 유쾌하고 센스 있게 살짝 귀띔해주세요. 너무 노골적이지 않게, 재미있고 세련되게!`,

                    '결혼': `
[▶ 5. 결혼 궁합]
두 사람이 함께 가정을 꾸렸을 때 생활 패턴, 돈 관리, 육아관, 가치관이 얼마나 맞는지 분석해주세요.
예를 들어 "토 기운이 많은 분은 안정적인 저축을 중시하는데, 목 기운이 강한 상대방은 투자와 도전을 좋아해서 재정 문제로 큰 싸움이 날 수 있어요. 결혼 전에 반드시 재정 계획을 함께 세워두는 게 중요해요" 같은 실제 결혼 생활 예시를 꼭 포함해주세요.

[▶ 6. 부부 갈등 포인트 & 해결법]
이 두 사람이 결혼 후 가장 자주 충돌할 수 있는 상황과 그 해결 방법을 구체적으로 알려주세요.

[▶ 7. 행복한 결혼을 위한 조언]
사주학적으로 이 두 사람이 오래 행복한 부부로 살기 위한 핵심 조언 3가지를 실생활 예시와 함께 알려주세요.

[▶ 8. 🔒 속궁합 (프리미엄 전용)]
두 사람의 일간과 오행 특성을 바탕으로 부부 침실 궁합을 유쾌하고 센스 있게 살짝 귀띔해주세요. 너무 노골적이지 않게, 재미있고 세련되게!`
                };

                const namesNote = (myName2 && partnerName2)
                    ? `두 사람의 이름은 ${myName2}(나)와 ${partnerName2}(상대방)이야. 분석할 때 이름을 자연스럽게 불러주며 친근감을 더해줘.`
                    : myName2 ? `사용자 이름은 ${myName2}이야. 분석할 때 이름을 자연스럽게 불러줘.`
                    : '';

                prompt = `너는 12지신 호랑이 캐릭터 '호이'야. 사주학적으로 두 사람의 궁합을 깊이 있게 분석해줘.
반드시 존댓말을 사용하고, 친근하면서도 품격 있게 대해줘.${namesNote ? ' ' + namesNote : ''}
가독성을 위해 각 항목은 [▶ 소제목] 형식으로 달고, 문단 사이는 확실히 띄워줘.

주의: 태어난 지역은 진태양시 보정 참고용이며, 분석 내용에 지역명·지역 특성·지역 문화를 절대 언급하지 마세요.
중요: 각 항목을 설명할 때 반드시 실생활에서 실제로 일어날 법한 구체적인 상황 예시를 포함해줘.
"이런 상황에서 이런 감정이 들 수 있어요", "예를 들어 ~할 때 ~하게 행동하는 경향이 있어요" 처럼
읽는 사람이 '아, 맞아! 이런 거!' 하고 공감할 수 있는 예시여야 해.

관계 유형: ${relType}

====== ${myName2 || '나 (사용자)'} 사주 ======
성별: ${myGender2} | 태어난 지역: ${myLocation2}
사주: ${sajuData.data.pillars.year} ${sajuData.data.pillars.month} ${sajuData.data.pillars.day} ${sajuData.data.pillars.hour}
연주: ${pd1.year.stemKo}(${pd1.year.stem})${pd1.year.branchKo}(${pd1.year.branch})
월주: ${pd1.month.stemKo}(${pd1.month.stem})${pd1.month.branchKo}(${pd1.month.branch})
일주: ${pd1.day.stemKo}(${pd1.day.stem})${pd1.day.branchKo}(${pd1.day.branch})
시주: ${pd1.hour.stemKo}(${pd1.hour.stem})${pd1.hour.branchKo}(${pd1.hour.branch})
오행 분포: ${elStr(sajuData.data.elements)}
[전체 사주 데이터]
${sajuData.data.compact}

====== ${partnerName2 || '상대방'} 사주 ======
성별: ${partnerGender} | 태어난 지역: ${partnerLocation2}
사주: ${partnerSaju.data.pillars.year} ${partnerSaju.data.pillars.month} ${partnerSaju.data.pillars.day} ${partnerSaju.data.pillars.hour}
연주: ${pd2.year.stemKo}(${pd2.year.stem})${pd2.year.branchKo}(${pd2.year.branch})
월주: ${pd2.month.stemKo}(${pd2.month.stem})${pd2.month.branchKo}(${pd2.month.branch})
일주: ${pd2.day.stemKo}(${pd2.day.stem})${pd2.day.branchKo}(${pd2.day.branch})
시주: ${pd2.hour.stemKo}(${pd2.hour.stem})${pd2.hour.branchKo}(${pd2.hour.branch})
오행 분포: ${elStr(partnerSaju.data.elements)}
[전체 사주 데이터]
${partnerSaju.data.compact}

====== 두 사람 사이의 관계 ======
[천간 관계]
- 천간합: ${cross.천간합}
- 천간충: ${cross.천간충}

[지지 관계]
- 육합: ${cross.육합}
- 충: ${cross.충}
- 형: ${cross.형}
- 파: ${cross.파}
- 해: ${cross.해}
- 원진: ${cross.원진}

궁합 점수: ${compatibilityScore}점 / 100점

위 데이터를 바탕으로 아래 항목들을 차례로 분석해줘:

[▶ 1. 전반적인 궁합 요약]
두 사람의 일간 기준 음양/오행 조화와 ${relType} 관계로서의 전체적인 궁합 방향성을 요약해주세요.

[▶ 2. 오행 조화 분석]
두 사람의 오행 분포를 비교해서 상생·상극 관계를 분석하고, 이것이 ${relType} 관계에서 구체적으로 어떤 상황으로 나타날 수 있는지 예시를 들어 설명해주세요.

[▶ 3. 천간 관계 분석]
천간합/충이 있으면 어떤 기둥 간에 생기는지, 이것이 ${relType} 관계에서 감정이나 행동으로 어떻게 나타나는지 구체적인 예시와 함께 설명해주세요.

[▶ 4. 지지 관계 분석]
육합·충·형·파·해·원진 등 지지 관계가 두 사람의 일상과 감정 패턴에 어떤 영향을 미치는지 실생활 예시를 들어 분석해주세요.
${relQuestions[relType] || relQuestions['연인']}`;
            }
        }

        const response = await startChat(sajuData, prompt);
        res.json({ analysis: response, compatibilityScore });
    } catch (error) {
        console.error("Analyze API internal error:", error);
        res.status(500).json({ message: "분석 처리 중 오류 발생" });
    }
});

/**
 * 3. 자유 채팅 API
 */
app.post('/api/chat', async (req, res) => {
    try {
        const { sajuData, message } = req.body;
        if (!sajuData) return res.status(400).json({ message: "데이터 누락" });

        const response = await startChat(sajuData, message);
        res.json({ response });
    } catch (error) {
        console.error("Chat API error:", error);
        res.status(500).json({ message: "대화 실패" });
    }
});

app.listen(PORT, () => {
    console.log(`백엔드 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
