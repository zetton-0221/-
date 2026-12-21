// HTMLから色の入力欄を取得する
const colorInput = document.getElementById("colorName");

// HTMLから色の追加ボタンを取得する
const addColorButton = document.getElementById("addColor");

// HTMLから色の一覧を表示する場所を取得する
const colorList = document.getElementById("colorList");

// 色ごとの数量を管理するオブジェクト
const colorCounts = Object.create(null);

// 現在選択されている色を管理する変数
// 初期状態では何も選択されていない
let selectedColor = null;

// 追加ボタンがクリックされたときに処理を実行する
addColorButton.addEventListener("click", function () {

    // 入力された色名を取得し、前後の空白を取り除く
    const color = colorInput.value.trim();

    // 色名が空欄の場合は処理を終了する
    if (color === "") {
        return;
    }

    // すでに登録されている色の場合は処理を終了する
    if (color in colorCounts) {
        alert("この色は登録済みです");
        return;
    }

    // 新しく登録した色の初期数量を0枚に設定する
    colorCounts[color] = 0;
    // 新しいボタンを作成する
    const colorButton = document.createElement("button");

    // 色ボタンには色名だけを表示する
colorButton.textContent = color;

        // 色のボタンがクリックされたときの処理
    colorButton.addEventListener("click", function () {

        // 色一覧にあるすべてのボタンを取得する
        const allColorButtons = colorList.querySelectorAll("button");

        // すべての色ボタンの選択状態を解除する
        allColorButtons.forEach(function (button) {
            button.classList.remove("selected");
        });

        // クリックしたボタンを選択状態にする
        colorButton.classList.add("selected");

　　　　　// 現在選択している色名を変数に記録する
　　　　　selectedColor = color;
    });

        // 色名と数量をまとめるdiv要素を作成する
    const colorRow = document.createElement("div");

    // CSSで設定したcolor-rowクラスを付ける
    colorRow.classList.add("color-row");

    // 数量を直接入力するための入力欄を作成する
    const countInput = document.createElement("input");

    // 数値入力専用の入力欄にする
    countInput.type = "number";

    // 入力欄の初期値を0にする
    countInput.value = 0;

    // 入力できる最小値を設定する
    countInput.min = 0;

    // 整数単位で入力する
    countInput.step = 1;

    // 数量が直接変更されたときの処理
    countInput.addEventListener("change", function () {

        // 入力された数量を取得する
        const newCount = countInput.valueAsNumber;

        // 負数、小数、空欄などの不正な入力を防止する
        if (!Number.isSafeInteger(newCount) || newCount < 0) {

            // 不正な場合は変更前の数量に戻す
            countInput.value = colorCounts[color];
            return;

        }

        // 色ごとの数量データを書き換える
        colorCounts[color] = newCount;

        // 合計枚数を再計算する
        updateTotal();

    });

    // グループの中に色ボタンを追加する
    colorRow.appendChild(colorButton);

    // グループの中に数量入力欄を追加する
    colorRow.appendChild(countInput);

    // 完成したグループを色一覧に追加する
    colorList.appendChild(colorRow);

    // 色の入力欄を空欄に戻す
    colorInput.value = "";

});

// HTMLからすべての加算ボタンを取得する
const countButtons = document.querySelectorAll("#countButtons button");

// HTMLから合計枚数の表示部分を取得する
const totalCount = document.getElementById("totalCount");


// すべての加算ボタンにクリック処理を設定する
countButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // 色が選択されていない場合は処理を終了する
        if (selectedColor === null) {
            alert("色を選択してください");
            return;
        }

        // 押されたボタンの加算数量を数値として取得する
        const amount = Number(button.dataset.count);

        // 選択中の色の数量に加算する
        colorCounts[selectedColor] += amount;

        // 現在選択されている色ボタンを取得する
        const selectedButton = colorList.querySelector(".selected");

        // 選択中の色ボタンと同じ行にある数量入力欄を取得する
const selectedInput =
    selectedButton.parentElement.querySelector("input");

// 数量入力欄に加算後の枚数を表示する
selectedInput.value = colorCounts[selectedColor];

        // 合計枚数を再計算する
　　　　　updateTotal();

    });

});

// 合計枚数を計算して画面に表示する共通関数
function updateTotal() {

    // すべての色の数量を合計する
    const total = Object.values(colorCounts).reduce(
        function (sum, count) {
            return sum + count;
        }, 0
    );

    // 計算結果を画面に表示する
    totalCount.textContent = total;

}
// リセットボタンを取得する
const resetButton = document.getElementById("resetButton");

// リセットボタンが押されたときの処理
resetButton.addEventListener("click", function () {

    // 誤操作を防ぐために確認メッセージを表示する
    const result = confirm("すべての入力内容をリセットしますか？");

    // キャンセルされた場合は処理を終了する
    if (!result) {
        return;
    }

    // ページを再読み込みして初期状態に戻す
    location.reload();

});
// 拡大ボタンを取得する
const expandButton = document.getElementById("expandButton");

// 拡大ボタンが押されたときの処理
expandButton.addEventListener("click", function () {

    // bodyのexpandedクラスを付け外しする
    const isExpanded = document.body.classList.toggle("expanded");

    // 現在の状態に応じてボタンの文字を変更する
    expandButton.textContent = isExpanded ? "戻す" : "拡大";

    // ボタンの選択状態を設定する
    expandButton.setAttribute("aria-pressed", isExpanded);

    // 拡大したときは色一覧の先頭を表示する
    if (isExpanded) {
        colorList.scrollTop = 0;
    }

});
/* ==========================================
   入荷・出荷の画面切り替え処理
========================================== */

// 切り替えボタンのリンクを取得する
const modeSwitchLink =
    document.querySelector(".mode-switch a");

// 切り替えボタンを押したとき
modeSwitchLink.addEventListener("click", function (event) {

    // 品番が入力されているか確認する
    const hasProduct =
        document.getElementById("productCode")
            .value.trim() !== "";

    // 色名が入力途中か確認する
    const hasColorInput =
        document.getElementById("colorName")
            .value.trim() !== "";

    // 登録済みの色があるか確認する
    const hasColors =
        document.getElementById("colorList")
            .children.length > 0;

    // 入力中のデータが存在する場合
    if (hasProduct || hasColorInput || hasColors) {

        // 画面切り替えの確認を表示する
        const confirmed = confirm(

            "画面を切り替えると現在の入力データが失われます。\n" +
            "切り替えますか？"

        );

        // キャンセルされた場合は移動を中止する
        if (!confirmed) {

            event.preventDefault();

        }

    }

});