const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

const validExtensions = ['.java', '.py', '.cpp', '.c', '.js', '.kt'];

// ===== SWEA 중복 판별용 설정 =====
// src/ 파일 중 파일명에 문제 번호가 없는 것들: 파일명 접두사 → SWEA 문제 번호
// (접두사로 매칭하므로 _BFS/_DFS 같은 풀이 변형도 같은 문제로 묶인다)
// 새 파일은 D4_1234_Name.java 처럼 번호를 넣어 이름을 지으면 여기에 추가할 필요 없음
const SWEA_ALIASES = [
    ['D3_SW_8th_Cipher', '1230'],
    ['D3_SW_Basic_5th_Magnetic', '1220'],
    ['D4_SW_Basic_9th_Inorder', '1231'],
    ['D4_SW_Basic_9th_Operator', '1232'],
    ['D4_SW_Application_4th_SupplyRoute', '1249'],
    ['D4_SW_Application_4th_ToOne', '1251'],
    ['D5_SW_Application_3th_BestRoute', '1247'],
    ['D5_SW_Application_3th_CommonAncient', '1248'],
    ['D6_SW_Application_7th_Chemical2', '1260'],
    ['D6_SW_Application_10th_WorkOrder', '1267'],
    ['SW_Test_A_Processor', '1767'],
    ['SW_Test_A_MountainRoute', '1949'],
    ['SW_Test_A_SwimFee', '1952'],
    ['SW_Test_A_CatchUnderground', '1953'],
    ['SW_Test_A_DessertCafe', '2105'],
    ['SW_Test_A_HoneySales', '2115'],
    ['SW_Test_A_MicroIsolation', '2382'],
    ['SW_Test_A_LunchTime', '2383'],
    ['SW_Test_A_MakeNumber', '4008'],
    ['SW_Test_A_Runway', '4014'],
    ['SW_Test_A_Cook', '4128'],
    ['SW_Test_A_WirelessCharge', '5644'],
    ['SW_Test_A_PinBall', '5650'],
    ['SW_Test_A_StemCell', '5653'],
    ['SW_Test_A_TreasureBoxPW', '5658'],
    // SWEA 번호가 없는 문제: 풀이 변형만 하나로 묶는다
    ['SW_Test_A_GradSemester', 'SW_Test_A_GradSemester'],
    ['SW_Test_A_IslandConnection', 'SW_Test_A_IslandConnection'],
];

// src/ 안에 있지만 SWEA 풀이가 아닌 파일 (BOJ_* 는 BOJ 통계로 따로 집계)
const NON_SWEA_PATTERN = /^(BOJ_|Test_)|^(Main|Solution)$/;
const BOJ_IN_SRC_PATTERN = /^BOJ_[^_]+_(\d+)/;

function isSourceFile(filePath) {
    return validExtensions.includes(path.extname(filePath));
}

function listSourceFiles(dir) {
    // 폴더가 존재하지 않으면 빈 목록 반환
    if (!fs.existsSync(dir)) return [];

    let result = [];
    for (const file of fs.readdirSync(dir)) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            result = result.concat(listSourceFiles(fullPath)); // 하위 폴더 탐색
        } else if (isSourceFile(fullPath)) {
            result.push(fullPath);
        }
    }
    return result;
}

function countFiles(dir) {
    return listSourceFiles(dir).length;
}

// BaekjoonHub 구조(<플랫폼>/<난이도>/<번호>. <제목>/)에서 문제 번호 집합을 만든다
function problemNumbersIn(platformDir) {
    const keys = new Set();
    if (!fs.existsSync(platformDir)) return keys;

    for (const level of fs.readdirSync(platformDir)) {
        const levelDir = path.join(platformDir, level);
        if (!fs.statSync(levelDir).isDirectory()) continue;

        for (const problem of fs.readdirSync(levelDir)) {
            const problemDir = path.join(levelDir, problem);
            if (!fs.statSync(problemDir).isDirectory()) continue;
            if (countFiles(problemDir) === 0) continue;

            const match = problem.match(/^(\d+)\./);
            keys.add(match ? match[1] : problem);
        }
    }
    return keys;
}

function srcFileNames() {
    return listSourceFiles(path.join(ROOT, 'src')).map(f => path.parse(f).name);
}

function sweaKeyFromSrc(name) {
    const numbered = name.match(/^D\d_(\d+)_/);
    if (numbered) return numbered[1];

    const alias = SWEA_ALIASES.find(([prefix]) => name.startsWith(prefix));
    return alias ? alias[1] : name;
}

// SWEA = SWEA/(BaekjoonHub) ∪ src/ 의 SWEA 풀이, 문제 번호 기준 중복 제거
function countSWEA() {
    const keys = problemNumbersIn(path.join(ROOT, 'SWEA'));
    for (const name of srcFileNames()) {
        if (NON_SWEA_PATTERN.test(name)) continue;
        keys.add(sweaKeyFromSrc(name));
    }
    return keys.size;
}

// BOJ = 백준/(BaekjoonHub) ∪ src/BOJ_* , 문제 번호 기준 중복 제거
function countBOJ() {
    const keys = problemNumbersIn(path.join(ROOT, '백준'));
    for (const name of srcFileNames()) {
        const match = name.match(BOJ_IN_SRC_PATTERN);
        if (match) keys.add(match[1]);
    }
    return keys.size;
}

const platforms = {
    "BOJ": countBOJ,
    "Programmers": () => countFiles(path.join(ROOT, '프로그래머스')),
    "SWEA": countSWEA,
    "LeetCode": () => countFiles(path.join(ROOT, 'LeetCode')),
    "CodeTree": () => countFiles(path.join(ROOT, 'CodeTree'))
};

function createProgressBar(percent) {
    const totalBlocks = 20; // 전체 막대 길이
    const filledBlocks = Math.round((percent / 100) * totalBlocks);
    const emptyBlocks = totalBlocks - filledBlocks;

    return '█'.repeat(filledBlocks) + '░'.repeat(emptyBlocks);
}

function generateMarkdown() {
    let stats = {};
    let total = 0;

    for (const [name, counter] of Object.entries(platforms)) {
        const count = counter();
        stats[name] = count;
        total += count;
    }

    let md = `\`\`\`text\n`;
    for (const [name, count] of Object.entries(stats)) {
        if (count === 0) continue;
        const percent = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
        const bar = createProgressBar(percent);
        md += `${name.padEnd(15, ' ')} ${bar} ${percent}%\n`;
    }
    md += `\`\`\`\n\n`;

    // 마크다운 텍스트 커스텀 ==============================
    md += `### 📈 Problem Solving Stats\n\n`;
    md += `| 플랫폼 | 풀이 수 | 비중 |\n`;
    md += `| :--- | :--- | :--- |\n`;
    // ===============================================

    for (const [name, count] of Object.entries(stats)) {
        const percent = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
        md += `| ${name} | ${count} | ${percent}% |\n`;
    }
    md += `| **Total** | **${total}** | **100%** |\n`;

    return md;
}

function updateReadme(newStatsMd) {
    const readmePath = path.join(ROOT, 'README.md');
    let content = fs.readFileSync(readmePath, 'utf8');

    // 섹션 사이 공백까지 통째로 교체해서 실행할 때마다 빈 줄이 늘어나지 않게 한다
    const pattern = /## 📊 Platform Ratio[\s\S]*?(?=---\s*## 📂 Directory Structure)/;

    if (pattern.test(content)) {
        content = content.replace(pattern, () => `## 📊 Platform Ratio\n\n${newStatsMd}\n`);
        fs.writeFileSync(readmePath, content, 'utf8');
        console.log("✅ README.md Update Complete!");
    } else {
        console.error("❌ Error: 원인부터 찾아라 형수야");
    }
}

if (process.argv.includes('--dry-run')) {
    console.log(generateMarkdown());
} else {
    updateReadme(generateMarkdown());
}
