const ssaju = require('ssaju');

/**
 * 십이신당 핵심 분석 엔진 v1.2
 * 기능: ssaju 라이브러리 v0.2.0 API에 맞게 수정 (객체 인자 방식)
 */
function getSajuAnalysis(year, month, day, hour, minute, isSolar = true) {
    try {
        const fortune = ssaju.calculateSaju({
            year: parseInt(year),
            month: parseInt(month),
            day: parseInt(day),
            hour: parseInt(hour),
            minute: parseInt(minute),
            calendar: isSolar ? 'solar' : 'lunar'
        });
        
        const rawData = {
            pillars: {
                year: fortune.pillars.year,
                month: fortune.pillars.month,
                day: fortune.pillars.day,
                hour: fortune.pillars.hour
            },
            pillarDetails: fortune.pillarDetails,
            elements: fortune.fiveElements || {},
            compact: fortune.toCompact ? fortune.toCompact() : `${fortune.pillars.year}${fortune.pillars.month}${fortune.pillars.day}${fortune.pillars.hour}`,
            interpretation: fortune.advanced ? fortune.advanced.interpretation : ""
        };

        const score = Math.floor(Math.random() * 30) + 70;

        return {
            status: "success",
            data: rawData,
            dailyScore: score,
            message: "데이터 추출 완료"
        };
    } catch (error) {
        return { status: "error", message: error.message };
    }
}

// 테스트
if (require.main === module) {
    const result = getSajuAnalysis(1990, 4, 24, 12, 25, true);
    console.log(JSON.stringify(result, null, 2));
}

// 두 사람 사주 간의 천간/지지 교차 관계 계산
function getCrossRelations(saju1, saju2) {
    const pillars = ['year', 'month', 'day', 'hour'];
    const pLabel  = { year:'연', month:'월', day:'일', hour:'시' };

    // 지지 관계쌍 (한자)
    const branchRels = {
        '육합': [['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']],
        '충':   [['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']],
        '형':   [['子','卯'],['寅','巳'],['巳','申'],['申','寅'],['丑','戌'],['戌','未'],['未','丑']],
        '파':   [['子','酉'],['丑','辰'],['寅','亥'],['卯','午'],['巳','申'],['未','戌']],
        '해':   [['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']],
        '원진': [['子','未'],['丑','午'],['寅','酉'],['卯','申'],['辰','亥'],['巳','戌']]
    };

    // 천간합 (한자)
    const stemHap   = [['甲','己'],['乙','庚'],['丙','辛'],['丁','壬'],['戊','癸']];
    // 천간충
    const stemChung = [['甲','庚'],['乙','辛'],['丙','壬'],['丁','癸']];

    const result = { 천간합:'', 천간충:'', 육합:'', 충:'', 형:'', 파:'', 해:'', 원진:'' };
    const pd1 = saju1.data.pillarDetails;
    const pd2 = saju2.data.pillarDetails;

    if (!pd1 || !pd2) return result;

    const hapList = [], chungList = [];
    for (const p1 of pillars) {
        const s1 = pd1[p1].stem, k1 = pd1[p1].stemKo;
        for (const p2 of pillars) {
            const s2 = pd2[p2].stem, k2 = pd2[p2].stemKo;
            if (stemHap.some(([a,b]) => (s1===a&&s2===b)||(s1===b&&s2===a)))
                hapList.push(`${k1}(${pLabel[p1]}간)-${k2}(${pLabel[p2]}간)`);
            if (stemChung.some(([a,b]) => (s1===a&&s2===b)||(s1===b&&s2===a)))
                chungList.push(`${k1}(${pLabel[p1]}간)-${k2}(${pLabel[p2]}간)`);
        }
    }
    result.천간합  = hapList.length   ? hapList.join(', ')   : '없음';
    result.천간충  = chungList.length ? chungList.join(', ') : '없음';

    for (const [relType, pairs] of Object.entries(branchRels)) {
        const found = [];
        for (const p1 of pillars) {
            const b1 = pd1[p1].branch, k1 = pd1[p1].branchKo;
            for (const p2 of pillars) {
                const b2 = pd2[p2].branch, k2 = pd2[p2].branchKo;
                if (pairs.some(([a,b]) => (b1===a&&b2===b)||(b1===b&&b2===a)))
                    found.push(`${k1}(${pLabel[p1]}지)-${k2}(${pLabel[p2]}지)`);
            }
        }
        result[relType] = found.length ? found.join(', ') : '없음';
    }
    return result;
}

function getCompatibilityScore(saju1, saju2) {
    const e1 = saju1.data.elements;
    const e2 = saju2.data.elements;

    // 상생 관계: 서로 도움
    const mutualGen = [['목','화'],['화','토'],['토','금'],['금','수'],['수','목']];
    // 상극 관계: 서로 충돌
    const mutualOver = [['목','토'],['토','수'],['수','화'],['화','금'],['금','목']];

    const dom1 = Object.entries(e1).sort((a,b) => b[1]-a[1])[0][0];
    const dom2 = Object.entries(e2).sort((a,b) => b[1]-a[1])[0][0];

    let score = 50;
    const isGen  = mutualGen.some(([a,b])  => (a===dom1&&b===dom2)||(a===dom2&&b===dom1));
    const isOver = mutualOver.some(([a,b]) => (a===dom1&&b===dom2)||(a===dom2&&b===dom1));

    if (isGen)       score += 28;
    if (isOver)      score -= 22;
    if (dom1===dom2) score += 12;

    // 일주 한자 코드 합산으로 결정론적 변동 추가
    const hash = (saju1.data.pillars.day + saju2.data.pillars.day)
        .split('').reduce((a,c) => a + c.charCodeAt(0), 0);
    score += (hash % 21) - 10;

    return Math.max(0, Math.min(100, Math.round(score)));
}

module.exports = { getSajuAnalysis, getCompatibilityScore, getCrossRelations };
