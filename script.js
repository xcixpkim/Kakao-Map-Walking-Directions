const coords = {
    "대학본관": "963341,461166",
    "법정관": "963501,461145",
    "상경관": "963175,461203",
    "국제관": "963038,461530",
    "동의스포츠센터": "963541,461318",
    "상영관(제2학생회관)": "963489,461530",
    "수덕전(학생회관)": "963578,461749",
    "제1인문관": "963725,461599",
    "제2인문관": "963782,461785",
    "효민체육관": "963892,462026",
    "중앙도서관": "963639,462005",
    "성파글로벌관": "963346,461951",
    "제2효민생활관": "963141,462149",
    "의료보건관": "963282,462107",
    "생활과학관": "963328,462329",
    "음악관": "963384,462557",
    "창의관": "963718,462335",
    "지천관": "963639,462474",
    "산학협력관": "963819,462590",
    "건윤관": "963844,462805",
    "공학관": "963944,462525",
    "정보공학관": "963996,462916",
    "제1효민생활관": "964359,462368",
    "학생군사교육단": "964086,461928",
    "행복기숙사(미래생활관)": "963337,461846",
    "효민야구장": "963278,460937",
    "효민축구장": "964247,462076",
    "효민원(교육이념비)": "963305,461414",
    "햇발터(혜안지)": "963318,461587",
    "정심정": "963573,461431",
    "야외음악당": "963214,461858",
    "테니스장": null,
    "건학이념비": null,
    "정문": "963482,462825",
    "지천주차장": "963650,462558"
};

const placeIds = {
    "대학본관": "17567947",
    "법정관": "443993613",
    "상경관": "17555572",
    "국제관": "17567948",
    "동의스포츠센터": "17564059",
    "상영관(제2학생회관)": "17562178",
    "수덕전(학생회관)": "17555583",
    "제1인문관": "17567937",
    "제2인문관": "17555663",
    "효민체육관": "17555581",
    "중앙도서관": "17806811",
    "성파글로벌관": "17562232",
    "제2효민생활관": "17566019",
    "의료보건관": "1225814339",
    "생활과학관": "1410626926",
    "음악관": "1818343773",
    "창의관": "2039104218",
    "지천관": "25972164",
    "산학협력관": "1994398144",
    "건윤관": "17564048",
    "공학관": "11327797",
    "정보공학관": "17561330",
    "제1효민생활관": "14921059",
    "학생군사교육단": "17562177",
    "행복기숙사(미래생활관)": "27389111",
    "효민야구장": "17568468",
    "효민축구장": "26962375",
    "효민원(교육이념비)": "17564976",
    "햇발터(혜안지)": "17565982",
    "정심정": "17806843",
    "야외음악당": "17555690",
    "테니스장": null,
    "건학이념비": null,
    "정문": "1567679508",
    "지천주차장": "901524804"
};


const $ = (id) => document.getElementById(id);
const startSelect = $("start"), endSelect = $("end"), modal = $("modal"), view = $("view");
const label = (name) => name.replace("_", " ");
const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
                 (!/Windows|CrOS/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let url = "";

// 초기 프로젝트의 URL 조합 로직 (좌표 + 도착지 장소 고유값)
function buildKakaoUrl(start, end) {
    const startName = `동의대학교 ${start}`;
    const endName = `동의대학교 ${end}`;
    if (isMobile) {
        const [sx, sy] = coords[start].split(",");
        const [ex, ey] = coords[end].split(",");
        return "https://m.map.kakao.com/actions/routeView?" +
               new URLSearchParams({ startLoc: startName, sx, sy, endLoc: endName, ex, ey });
    }
    return `https://map.kakao.com/?map_type=TYPE_MAP&target=walk` +
           `&rt=${coords[start]},${coords[end]}` +
           `&rt1=${encodeURIComponent(startName)}` +
           `&rt2=${encodeURIComponent(endName)}` +
           `&rtIds=,${placeIds[end]}`;
}

// 매번 새 iframe을 만들어 뒤로 가기 기록이 쌓이지 않게 함
function loadFrame() {
    const frame = document.createElement("iframe");
    frame.title = "카카오맵 웹 페이지";
    frame.src = url;
    const stage = document.createElement("div");
    stage.className = "stage";
    stage.append(frame);
    view.replaceChildren(stage);
    fitStage();
}

// 모달이 작으면 페이지를 360x420 이상으로 그린 뒤 통째로 축소해 배치가 깨지지 않게 함
function fitStage() {
    const stage = view.firstElementChild;
    const width = view.clientWidth, height = view.clientHeight;
    if (!stage || !width || !height) return;
    const scale = Math.min(1, width / 360, height / 420);
    stage.style.width = `${width / scale}px`;
    stage.style.height = `${height / scale}px`;
    stage.style.transform = `scale(${scale})`;
}
new ResizeObserver(fitStage).observe(view);

const picker = $("picker");
let target = startSelect;

function badge(name) {
    const mark = document.createElement("span");
    mark.className = isNaN(numbers[name]) ? "num letter" : "num";
    mark.textContent = numbers[name];
    return mark;
}

// 선택 값을 뱃지가 있는 버튼에 표시
function showPicks() {
    for (const [select, button, text] of [[startSelect, $("startBtn"), "출발지를 선택하세요"], [endSelect, $("endBtn"), "도착지를 선택하세요"]]) {
        const name = select.value;
        button.replaceChildren(...(name ? [badge(name), label(name)] : [text]));
        button.classList.toggle("empty", !name);
    }
}

function openPicker(select, title) {
    target = select;
    $("pickerTitle").textContent = title;
    $("list").replaceChildren(...Object.keys(numbers)
        .sort((a, b) => numbers[a].localeCompare(numbers[b], "en", { numeric: true }))
        .map((name) => {
            const item = document.createElement("li"), button = document.createElement("button");
            button.type = "button";
            button.append(badge(name), label(name));
            if (name === select.value) button.setAttribute("aria-current", "true");
            if (!coords[name]) {
                const note = document.createElement("small");
                note.textContent = "카카오맵 미등록 · 선택 불가";
                button.append(note);
                button.disabled = true;
            }
            button.addEventListener("click", () => {
                target.value = name;
                picker.close();
                refresh();
            });
            item.append(button);
            return item;
        }));
    picker.showModal();
    const current = $("list").querySelector("[aria-current]");
    if (current) current.scrollIntoView({ block: "center" });
    else $("list").scrollTop = 0;
}

function refresh() {
    showPicks();
    const start = startSelect.value, end = endSelect.value;
    const same = start && start === end;
    $("find").disabled = !start || !end || same;
    $("guide").textContent = same ? "출발지와 도착지를 다르게 선택해 주세요." : "";
}

function openRoute() {
    if ($("find").disabled) return;
    url = buildKakaoUrl(startSelect.value, endSelect.value);
    $("address").value = url;
    loadFrame();
    modal.showModal();
    fitStage();
}

function closeRoute() {
    if (modal.open) modal.close();
    view.replaceChildren();
}

function clearAll() {
    picker.close();
    closeRoute();
    startSelect.value = endSelect.value = "";
    refresh();
}

// 캠퍼스맵 건물 번호 (드롭다운 표시에만 사용, URL에는 넣지 않음)
const numbers = { "대학본관": "1", "법정관": "2", "상경관": "3", "국제관": "5", "동의스포츠센터": "6", "상영관(제2학생회관)": "7", "수덕전(학생회관)": "8", "제1인문관": "9", "제2인문관": "10", "효민체육관": "11", "중앙도서관": "12", "성파글로벌관": "13", "제2효민생활관": "14", "의료보건관": "15", "생활과학관": "16", "음악관": "17", "창의관": "18", "지천관": "19", "산학협력관": "20", "건윤관": "21", "공학관": "22", "정보공학관": "23", "제1효민생활관": "24", "학생군사교육단": "25", "행복기숙사(미래생활관)": "26", "효민야구장": "A", "효민축구장": "B", "효민원(교육이념비)": "C", "햇발터(혜안지)": "D", "정심정": "E", "야외음악당": "F", "테니스장": "G", "건학이념비": "H", "정문": "I", "지천주차장": "J" };

for (const [select, text] of [[startSelect, "출발지를 선택하세요"], [endSelect, "도착지를 선택하세요"]]) {
    select.add(new Option(text, ""));
    for (const name of Object.keys(numbers).sort((a, b) => numbers[a].localeCompare(numbers[b], "en", { numeric: true }))) {
        const option = new Option(`${numbers[name]}. ${label(name)}`, name);
        if (!coords[name]) { // 카카오맵 미등록 장소
            option.disabled = true;
            option.text += " (카카오맵 미등록 · 선택 불가)";
        }
        select.add(option);
    }
    select.addEventListener("change", refresh);
}

$("tip").textContent = isMobile ? "도보 아이콘을 누르세요. 크롬 알림의 '계속'·'항상 허용'은 누르지 마세요." : "";

$("swap").addEventListener("click", () => {
    [startSelect.value, endSelect.value] = [endSelect.value, startSelect.value];
    refresh();
});
$("clear").addEventListener("click", clearAll);
$("startBtn").addEventListener("click", () => openPicker(startSelect, "출발지 선택"));
$("endBtn").addEventListener("click", () => openPicker(endSelect, "도착지 선택"));
$("pickerClose").addEventListener("click", () => picker.close());
$("find").addEventListener("click", openRoute);
$("close").addEventListener("click", closeRoute);
modal.addEventListener("cancel", (event) => { event.preventDefault(); closeRoute(); });
$("reload").addEventListener("click", loadFrame);

refresh();
