# seiyomati ｜ 旧市街広場

Three.jsで作った、住人のいない架空のヨーロッパ旧市街です。噴水のある広場から、建物の間を通って外周の路地を一周できます。歩けるのは屋外です。窓越しの店内はテクスチャで表現しています。

![時計塔と噴水がある旧市街広場](./screenshot.jpg)

## 操作

| 操作 | PC | スマートフォン |
| --- | --- | --- |
| 歩く | WASD または矢印キー | 左下のスティック |
| 速く歩く | 左Shiftを押しながら移動 | — |
| 見回す | 画面をドラッグ | スワイプ |
| 地図を開閉 | M または地図ボタン | 地図ボタン |
| 出発地点に戻る | 右上の丸い矢印 | 右上の丸い矢印 |

## 起動方法

Node.js 22.12以降とWebGL 2対応ブラウザを推奨します。

```sh
npm ci
npm run dev
```

ターミナルに表示されたURLを開きます。`npm run build` で静的配信用のファイルを `dist/` に出力します。`npm run preview` でビルド結果を確認できます。

## 素材

[Poly Haven](https://polyhaven.com/license) のCC0素材をWebPに変換して同梱しています。

- [石畳](https://polyhaven.com/a/patterned_cobblestone)
- [瓦](https://polyhaven.com/a/clay_roof_tiles_02)
- [漆喰](https://polyhaven.com/a/plastered_wall)
- [石壁](https://polyhaven.com/a/old_stone_wall)
- [空](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)

窓と店内、樹木の枝葉、花には、この街用にAIで生成した画像を使用しています。建物、時計塔、噴水、街灯、家具はコードで立体を組み立てています。

## GitHub Pages

[街を歩く](https://ferrarissound-design.github.io/seiyomati/)

GitHub Pages は main ブランチのルートから直接配信できます。静的配信用に Three.js r180 の ES モジュールとライセンスを vendor/ に同梱しています。Three.js を更新したときは node_modules/three/build/ の three.module.min.js と three.core.min.js、同パッケージの LICENSE も同期してください。タッチ端末では textures/ の mobile- で始まる軽量画像を読み込みます。
