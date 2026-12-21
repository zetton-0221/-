/* ==========================================
   01. HTML要素の取得
========================================== */

// 品番入力欄
const productCode = document.getElementById("productCode");

// 色名入力欄
const colorName = document.getElementById("colorName");

// 色の追加ボタン
const addColor = document.getElementById("addColor");

// 色一覧
const colorList = document.getElementById("colorList");

// 出荷予定枚数の合計
const plannedTotal = document.getElementById("plannedTotal");

// 実際の検数枚数の合計
const totalCount = document.getElementById("totalCount");

// 数量超過の警告エリア
const warning = document.getElementById("warning");

// 検数開始ボタン
const startButton = document.getElementById("startButton");

// 加算ボタン
const countButtons = document.querySelectorAll(
    "#countButtons button"
);

// リセットボタン
const resetButton = document.getElementById("resetButton");

// 拡大ボタン
const expandButton = document.getElementById("expandButton");


/* ==========================================
   02. データの管理
========================================== */

// 色ごとの情報を保存する配列
let colors = [];

// 現在選択している色
let selectedColor = null;

// 現在の画面状態
// setup：登録画面
// count：検数画面
let mode = "setup";

// 各色のHTML要素を管理する
const rowElements = new Map();


/* ==========================================
   03. 色の追加処理
========================================== */

function registerColor() {

    // 登録画面以外では追加しない
    if (mode !== "setup") {
        return;
    }

    // 入力された色名を取得する
    const name = colorName.value.trim();

    // 色名が未入力の場合
    if (name === "") {
        alert("色名を入力してください。");
        return;
    }

    // 同じ色がすでに登録されていないか確認する
    const exists = colors.some(
        color => color.name === name
    );

    if (exists) {
        alert("同じ色がすでに登録されています。");
        return;
    }

    // 新しい色の情報を配列に追加する
    colors.push({

        name: name,     // 色名
        planned: 0,     // 出荷予定数量
        count: 0        // 実際の検数数量

    });

    // 色名入力欄を空にする
    colorName.value = "";

    // 色一覧を更新する
    renderColors();

    // 合計枚数を更新する
    updateTotal();

    // 続けて色を入力できるようにする
    colorName.focus();

}

// 追加ボタンを押した場合
addColor.addEventListener("click", registerColor);

// Enterキーでも色を追加できるようにする
colorName.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        event.preventDefault();
        registerColor();

    }

});


/* ==========================================
   04. 色一覧の表示
========================================== */

function renderColors() {

    // 既存の色一覧を削除する
    colorList.innerHTML = "";

    // HTML要素の管理情報も初期化する
    rowElements.clear();

    // 登録されている色を順番に処理する
    colors.forEach(function (color) {

        // 色と数量をまとめる行を作成する
        const row = document.createElement("div");
        row.className = "color-row";


        /* ----------------------------------
           色の選択ボタン
        ---------------------------------- */

        const colorButton = document.createElement("button");

        colorButton.type = "button";
        colorButton.className = "color-button";

        // 色名を表示する要素
        const nameText = document.createElement("span");
        nameText.textContent = color.name;

        // 完了・超過を表示する要素
        const stateText = document.createElement("span");
        stateText.className = "color-state";

        // ボタンに色名と状態表示を追加する
        colorButton.appendChild(nameText);
        colorButton.appendChild(stateText);


        /* ----------------------------------
           数量入力欄
        ---------------------------------- */

        // 数量入力欄をまとめる外枠
        const quantityCell = document.createElement("div");
        quantityCell.className = "quantity-cell";

        // 数量入力欄を作成する
        const quantityInput = document.createElement("input");

        quantityInput.type = "number";
        quantityInput.inputMode = "numeric";
        quantityInput.step = "1";

        // 画面状態によって入力欄の内容を変更する
        if (mode === "setup") {

            // 登録画面では出荷予定数量を表示する
            quantityInput.value = color.planned;
            quantityInput.min = "1";

            quantityInput.setAttribute(
                "aria-label",
                color.name + "の出荷予定数量"
            );

        } else {

            // 検数画面では実際の検数数量を表示する
            quantityInput.value = color.count;
            quantityInput.min = "0";

            quantityInput.setAttribute(
                "aria-label",
                color.name + "の検数数量"
            );

        }

        // 入力欄をタップしたときに数字を選択する
        quantityInput.addEventListener("focus", function () {

            quantityInput.select();

        });


        /* ----------------------------------
           数量の直接入力・修正
        ---------------------------------- */

        quantityInput.addEventListener("input", function () {

            // 入力された数値を取得する
            const value = quantityInput.valueAsNumber;

            // 0以上の整数かどうかを判定する
            const valid =
                Number.isSafeInteger(value) && value >= 0;

            if (mode === "setup") {

                // 登録画面では出荷予定数量を変更する
                color.planned = valid ? value : 0;

            } else {

                // 検数画面では実績数量を変更する
                if (valid) {

                    color.count = value;

                } else if (quantityInput.value === "") {

                    color.count = 0;

                }

            }

            // 合計枚数を更新する
            updateTotal();

            // 色の状態を更新する
            updateColorState(color);

        });

        // 入力が終了した際に正しい数量を表示する
        quantityInput.addEventListener("change", function () {

            quantityInput.value =
                mode === "setup"
                    ? color.planned
                    : color.count;

        });

        // 数量入力欄を外枠に追加する
        quantityCell.appendChild(quantityInput);


        /* ----------------------------------
           予定数量の表示
        ---------------------------------- */

        // 検数画面の場合
        if (mode === "count") {

            // 実績数量の右側に予定数量を表示する
            const planValue = document.createElement("span");

            planValue.className = "plan-value";
            planValue.textContent = "/ " + color.planned;

            quantityCell.appendChild(planValue);

        }


        /* ----------------------------------
           色の選択処理
        ---------------------------------- */

        colorButton.addEventListener("click", function () {

            if (mode === "setup") {

                // 登録画面では数量入力欄に移動する
                quantityInput.focus();

            } else {

                // 検数画面では加算対象の色として選択する
                selectedColor = color;

                // すべての色の選択状態を更新する
                updateAllStates();

            }

        });


        /* ----------------------------------
           作成した要素を画面に追加する
        ---------------------------------- */

        row.appendChild(colorButton);
        row.appendChild(quantityCell);

        colorList.appendChild(row);

        // 後から数量や色を変更できるように登録する
        rowElements.set(color, {

            colorButton: colorButton,
            quantityInput: quantityInput,
            stateText: stateText

        });

    });

    // すべての色の表示状態を更新する
    updateAllStates();

}


/* ==========================================
   05. 合計枚数の計算
========================================== */

function updateTotal() {

    // 出荷予定数量の合計を計算する
    const planned = colors.reduce(

        (sum, color) => sum + color.planned,

        0

    );

    // 実際の検数数量の合計を計算する
    const counted = colors.reduce(

        (sum, color) => sum + color.count,

        0

    );

    // 計算結果を画面に表示する
    plannedTotal.textContent = planned;
    totalCount.textContent = counted;

    // 超過警告も更新する
    updateWarning();

}


/* ==========================================
   06. 検数開始処理
========================================== */

startButton.addEventListener("click", function () {

    // 品番が入力されているか確認する
    if (productCode.value.trim() === "") {

        alert("品番を入力してください。");

        productCode.focus();
        return;

    }

    // 色が登録されているか確認する
    if (colors.length === 0) {

        alert("色を追加してください。");
        return;

    }

    // 予定数量が入力されていない色を探す
    const invalidColor = colors.find(function (color) {

        return color.planned <= 0;

    });

    // 予定数量が0の色がある場合
    if (invalidColor) {

        alert(
            invalidColor.name +
            "の出荷予定数量を入力してください。"
        );

        // 未入力の数量欄に移動する
        rowElements.get(invalidColor).quantityInput.focus();

        return;

    }

    // すべての色の実績数量を0に設定する
    colors.forEach(function (color) {

        color.count = 0;

    });

    // 画面状態を検数モードに変更する
    mode = "count";

    document.body.dataset.mode = "count";

    // 最初に登録した色を選択状態にする
    selectedColor = colors[0];

    // 検数画面を描画する
    renderColors();

    // 合計枚数を更新する
    updateTotal();

});


/* ==========================================
   07. 数量の加算処理
========================================== */

countButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // 検数画面以外では加算しない
        if (mode !== "count") {
            return;
        }

        // 色が選択されていない場合
        if (selectedColor === null) {

            alert("色を選択してください。");
            return;

        }

        // ボタンに設定された加算数量を取得する
        const amount = Number(button.dataset.count);

        // 加算後の数量を計算する
        const nextCount = selectedColor.count + amount;

        // 正しい整数の範囲内か確認する
        if (!Number.isSafeInteger(nextCount)) {
            return;
        }

        // 選択中の色に数量を加算する
        selectedColor.count = nextCount;

        // 数量入力欄に結果を反映する
        rowElements.get(selectedColor)
            .quantityInput.value = selectedColor.count;

        // 色の状態を更新する
        updateColorState(selectedColor);

        // 合計枚数を更新する
        updateTotal();

    });

});


/* ==========================================
   08. 色別の数量照合
========================================== */

function updateColorState(color) {

    // 対象の色に対応するHTML要素を取得する
    const elements = rowElements.get(color);

    // HTML要素が存在しない場合
    if (!elements) {
        return;
    }

    const button = elements.colorButton;
    const stateText = elements.stateText;

    // 以前の表示状態を解除する
    button.classList.remove(
        "selected",
        "complete",
        "over"
    );

    stateText.textContent = "";

    // 登録画面では照合処理を行わない
    if (mode !== "count") {
        return;
    }

    // 選択されている色を判定する
    const isSelected = color === selectedColor;

    if (isSelected) {

        button.classList.add("selected");

    }

    button.setAttribute(
        "aria-pressed",
        String(isSelected)
    );

    // 予定数量と実際の検数数量が一致した場合
    if (color.count === color.planned) {

        // 赤色に変更する
        button.classList.add("complete");

        stateText.textContent = "完了";

    }

    // 予定数量を超過した場合
    else if (color.count > color.planned) {

        // オレンジ色に変更する
        button.classList.add("over");

        stateText.textContent = "超過";

    }

}


// すべての色の表示状態を更新する
function updateAllStates() {

    colors.forEach(function (color) {

        updateColorState(color);

    });

}


/* ==========================================
   09. 数量超過の警告表示
========================================== */

function updateWarning() {

    // 登録画面では警告を表示しない
    if (mode !== "count") {

        warning.textContent = "";
        return;

    }

    // 出荷予定数量を超えている色を取得する
    const overColors = colors.filter(function (color) {

        return color.count > color.planned;

    });

    // 超過している色がない場合
    if (overColors.length === 0) {

        warning.textContent = "";
        return;

    }

    // 超過している色と超過枚数を表示する
    const messages = overColors.map(function (color) {

        const difference = color.count - color.planned;

        return color.name + " +" + difference + "枚";

    });

    // 警告を画面に表示する
    warning.textContent =

        "数量超過： " + messages.join(" / ");

}


/* ==========================================
   10. 結果確認・拡大モード
========================================== */

expandButton.addEventListener("click", function () {

    // 拡大モードの切り替え
    const expanded = document.body.classList.toggle(
        "expanded"
    );

    // ボタンの文字を変更する
    expandButton.textContent =
        expanded ? "戻る" : "拡大";

    // ボタンの状態を更新する
    expandButton.setAttribute(
        "aria-pressed",
        String(expanded)
    );

});


/* ==========================================
   11. リセット処理
========================================== */

resetButton.addEventListener("click", function () {

    // 誤操作防止のため確認する
    const confirmed = confirm(

        "すべての検数データをリセットしますか？"

    );

    // キャンセルされた場合
    if (!confirmed) {
        return;
    }

    // 登録済みの色をすべて削除する
    colors = [];

    // 選択状態を解除する
    selectedColor = null;

    // 品番と色の入力欄を初期化する
    productCode.value = "";
    colorName.value = "";

    // 登録画面に戻す
    mode = "setup";

    document.body.dataset.mode = "setup";

    // 拡大モードを解除する
    document.body.classList.remove("expanded");

    expandButton.textContent = "拡大";

    expandButton.setAttribute(
        "aria-pressed",
        "false"
    );

    // 色一覧と合計枚数を更新する
    renderColors();
    updateTotal();

});


/* ==========================================
   12. 初期表示
========================================== */

renderColors();
updateTotal();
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