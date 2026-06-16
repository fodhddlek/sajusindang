const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { getSajuAnalysis } = require('./core_engine');

// 1. 설정
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "YOUR_API_KEY");
const personaPath = path.join(__dirname, 'persona_tiger.md');
const persona = fs.readFileSync(personaPath, 'utf8');

/**
 * AI 상담 메인 엔진
 */
async function startChat(userSajuData, userMessage) {
    try {
        // 모델 설정
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        // 프롬프트 구성 (사주 데이터 + 페르소나 + 사용자 메시지)
        const systemPrompt = `
${persona}

[사용자 사주 정보]
- 일주: ${userSajuData.data.pillars.day}
- 오행 구성: ${JSON.stringify(userSajuData.data.elements)}
- 분석 코드: ${userSajuData.data.compact}
- 오늘의 운세 점수: ${userSajuData.dailyScore}점

위의 페르소나와 사주 정보를 바탕으로 사용자에게 친근하고 전문적인 사주 상담을 제공해줘.
반드시 존댓말을 사용하고, 친근하면서도 품격 있게 대해줘. 사주학적 근거를 바탕으로 조언해줘.
19금 관련 질문이 들어오면 페르소나 가이드에 따라 존댓말을 유지하면서 유쾌하고 솔직하게 답변해.
`;

        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: systemPrompt + "\n알겠어. 이제 상담을 시작하자!" }],
                },
                {
                    role: "model",
                    parts: [{ text: "안녕하세요! 저는 십이신당 호이예요. 사주를 보니 오늘 기운이 아주 흥미롭네요. 궁금한 게 있으시면 뭐든 물어보세요!" }],
                },
            ],
        });

        const result = await chat.sendMessage(userMessage);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("AI 상담 중 오류 발생:", error);
        return "미안, 지금 기운이 좀 꼬였나 봐. 잠시 후에 다시 물어봐 줄래?";
    }
}

// 테스트 실행 (사용자 메시지 예시)
async function test() {
    console.log("--- 십이신당 '호이' 상담 테스트 ---");
    const sajuData = getSajuAnalysis(1990, 4, 24, 12, 25, true); // 사용자 예시 데이터
    const userMsg = "나 올해 연애운 어때? 그리고 밤에는 내가 어떤 스타일이야?";
    
    console.log(`사용자: ${userMsg}`);
    const aiResponse = await startChat(sajuData, userMsg);
    console.log(`호이: ${aiResponse}`);
}

if (require.main === module) {
    test();
}

module.exports = { startChat };
