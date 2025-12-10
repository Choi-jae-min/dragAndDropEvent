// 모든 카드 선택
const cards = document.querySelectorAll(".card");
// 모든 컬럼 선택
const columns = document.querySelectorAll(".column");

let draggingCard = null;
let placeholder = null;

cards.forEach(card => {
    // 드레그 스타트 함수 이벤트 리스너
    card.addEventListener("dragstart", (e) => {
        // 드래그 중인 카드 변수에 담고
        draggingCard = card;
        // dom 에 class name 업데이트 class card => card dragging
        card.classList.add("dragging");

        // 기본 드래그 이미지는 그대로 두고, 데이터만 세팅
        // 이 작업은 이동 작업이라고 브라우저에 선언 ,
        // "copy" → 복사
        // "move" → 이동
        // "link" → 링크
        e.dataTransfer.effectAllowed = "move";

        // 선택된 카드 정보를 짐처럼 들고 다님.
        e.dataTransfer.setData(
            "text/plain",
            JSON.stringify({
                id: card.dataset.id,
                fromColumn: card.parentElement.dataset.columnId
            })
        );
        // 카드에서 하는건 현재 어떤 카드가 드래드 되어있는지 class name 을 변경하고(css 영향), 해당 카드의 인덱스를 저장.
    });

    //드래그 이벤트 종료 리스너
    card.addEventListener("dragend", () => {
        //dragging class에서 제거 class card dragging => card
        draggingCard.classList.remove("dragging");
        // 드래그 카드 제거.
        draggingCard = null;

        // placeholder -> 드래그했을때 들어갈 자리에 미리 보여지던 카드 제거
        if (placeholder) {
            placeholder.remove();
            placeholder = null;
        }

        //
        columns.forEach(col => col.classList.remove("drag-over"));
    });
});

columns.forEach(column => {
    // 드래그 요소가 각 컬럼 위에 위치하면 발생하는 이벤트리스너
    column.addEventListener("dragover", (e) => {
        e.preventDefault(); // drop 허용
        e.dataTransfer.dropEffect = "move";

        // column class 에 drag-over 추가
        column.classList.add("drag-over");
        //현재 마우스 좌표 다음 카드 요소 확인( 현재 컬럼 , y 좌표)
        const afterElement = getDragAfterElement(column, e.clientY);

        if (!placeholder) {
            placeholder = document.createElement("div");
            placeholder.classList.add("placeholder");
        }

        //뒤에 카드가 더 이상 없을때
        if (afterElement == null) {
            // 맨뒤에 placeholder
            column.appendChild(placeholder);
        } else {
            // 아니면 afterElement 앞에 넣기
            column.insertBefore(placeholder, afterElement);
        }
    });

    // 컬럼 밖으로 드래그가 나갔을 때
    column.addEventListener("dragleave", (e) => {
        // 같은 걸런 내에서 이동 시 무시
        if (e.currentTarget.contains(e.relatedTarget)) return;
        // column class 에 drag-over 제거
        column.classList.remove("drag-over");
        //placeholder 가 있고, placeholder의 부모와 컬럼이 같으면 제거
        if (placeholder && placeholder.parentElement === column) {
            placeholder.remove();
        }
    });

    //드래그 끝났을때 리스너 추가
    column.addEventListener("drop", (e) => {
        e.preventDefault();
        column.classList.remove("drag-over");

        if (!draggingCard) return;

        // placeholder 위치에 카드 삽입
        if (placeholder && placeholder.parentElement === column) {
            column.insertBefore(draggingCard, placeholder);
            placeholder.remove();
            placeholder = null;
        } else {
            column.appendChild(draggingCard);
        }

        const raw = e.dataTransfer.getData("text/plain");
        if (raw) {
            const data = JSON.parse(raw);
            console.log("드롭 데이터:", data);
            console.log("toColumn:", column.dataset.columnId);
        }
    });
});

// 마우스 위치 기준으로 어느 카드 뒤에 들어갈지 계산
function getDragAfterElement(container/* 컬럼 */, y /*y좌표*/ ) {
    // 카드에서 dragging 중인 요소 제외한 카드 리스트
    const draggableElements = [...container.querySelectorAll(".card:not(.dragging)")];


    return draggableElements.reduce(
        (closest/* 지금까지 선택된 요소 */, child) => {
            const box = child.getBoundingClientRect();
            // offset = 현재 내 커서의 y좌표 - 카드의 top 좌표 - box.height / 2 => 카드의 중앙 위치
            const offset = y - box.top - box.height / 2;

            // 마우스가 이전 카드의 중아보다 위에있고 이전의 찾은 카드보다 더 가까우면
            if (offset < 0 && offset > closest.offset) {
                // 지금 찾은 카드를 리턴
                return { offset, element: child };
            } else {
                // 이전에 찾은 카드 그대로 리턴
                return closest;
            }
        },
        { offset: Number.NEGATIVE_INFINITY, element: null } // 초기값은 설정 안함.
    ).element;
}