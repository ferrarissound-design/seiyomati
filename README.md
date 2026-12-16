# seiyomati ｜ 旧市街の星探し

金髪の主人公を操作して、街に散らばった5つの星を集める三人称視点のミニゲームです。地図の黄色い星が目印です。すべて集めると左上の星ボタンから再挑戦できます。

噴水のある広場から、建物の間を通って外周の路地を一周できます。歩けるのは屋外です。窓越しの店内はテクスチャで表現しています。

![時計塔と噴水がある旧市街広場](./screenshot.jpg)

## 操作

| 操作 | PC | スマートフォン |
| --- | --- | --- |
| 歩く | WASD または矢印キー | 左下のスティック |
| 走る | Shiftを押しながら移動 | スティックを大きく倒す |
| 見回す | 画面をドラッグ | スワイプ |
| カメラの距離 | マウスホイール | 画面を2本指でピンチ |
| 地図を開閉 | M または地図ボタン | 地図ボタン |
| 出発地点に戻る | 右上の丸い矢印 | 右上の丸い矢印 |

## 画質

右上のスライダーのアイコンから選択できます。切り替えると、現在地と向きを保存して再読み込みします。

- [自動](https://ferrarissound-design.github.io/seiyomati/?quality=auto) は高精細な画像を使用し、操作中の描画速度に合わせて解像度を調整します。
- [高画質](https://ferrarissound-design.github.io/seiyomati/?quality=high) は描画解像度を画面の最大3倍、380万画素を上限に固定します。
- [軽量](https://ferrarissound-design.github.io/seiyomati/?quality=lite) は縮小した画像を読み込み、反射と画面上の奥行きを使った陰影処理を省きます。

自動と高画質では、広場の中心から六方向に撮影した街の画像を窓、石畳、噴水に映し込みます。視点に応じて反射方向が変わります。映る景色は静止画をもとにした近似です。

## 起動方法

Node.js 22.12以降とWebGL 2対応ブラウザを推奨します。

```sh
npm ci
npm run dev
```

ターミナルに表示されたURLを開きます。`npm run build` で静的配信用のファイルを `dist/` に出力します。`npm run preview` でビルド結果を確認できます。

## 素材

主人公は参考画像からThree.jsの形状で造形したモデルです。歩行時には脚の関節角を足先の目標位置から計算し、速度に応じて腕、髪、衣装を動かします。

[Poly Haven](https://polyhaven.com/license) のCC0素材をWebPに変換して同梱しています。

- [石畳](https://polyhaven.com/a/patterned_cobblestone)
- [瓦](https://polyhaven.com/a/clay_roof_tiles_02)
- [漆喰](https://polyhaven.com/a/plastered_wall)
- [風化の表現](https://polyhaven.com/a/concrete_wall_005)
- [石壁](https://polyhaven.com/a/old_stone_wall)
- [空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)

窓と店内、樹木の枝葉、花には、この街用にAIで生成した画像を使用しています。建物、時計塔、噴水、街灯、家具はコードで立体を組み立てています。

## GitHub Pages

[街を歩く](https://ferrarissound-design.github.io/seiyomati/)

GitHub Pages は main ブランチのルートから直接配信できます。静的配信用に Three.js r180 の ES モジュールとライセンスを vendor/ に同梱しています。Three.js を更新したときは node_modules/three/build/ の three.module.min.js と three.core.min.js、同パッケージの LICENSE も同期してください。軽量モードでは textures/ の mobile- で始まる画像を読み込みます。
