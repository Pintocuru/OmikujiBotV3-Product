// products/src/i18n/ui/ja/UiSettingsEternalDoorMessages.ts
export const uiSettingsEternalDoor = {
  uiSettings: {
    eternalDoor: {
      slots: {
        title: 'キャラクター・ドア',
        player: '走るキャラクター',
        door: 'ドア {n} の画像',
        doorSafe: '安全なドアの画像 {n}',
        doorTrap: 'ハズレのドア専用の画像',
        hint: '「ドアのデザインで当落を見分ける」がOFFのときは、ドア1〜3が上のレーンから順に使われます。ONのときは、ドア1・2が安全なドア(上の安全なドアがドア1)、ドア3がハズレのドア専用になります。画像のない枠は、ドット絵のドア(安全=青、ハズレ=赤)になります',
      },
      size: {
        label: '大きさ',
        description: 'プレイヤーとドアの共通サイズ',
      },
      revealByDesign: {
        label: 'ドアのデザインで当落を見分ける',
        description: 'ONにすると、正解とハズレのドアが見た目で分かります',
      },
      successSound: {
        label: '成功時の追加効果音',
        description: 'ドアを突破したときの効果音',
      },
      failureSound: {
        label: '失敗時の追加効果音',
        description: 'ハズレのドアに当たったときの効果音',
      },
      soundPlaceholder: '例: sounds/custom/success.mp3',
      background: {
        label: '背景',
        description: 'ゲーム開始時の背景',
      },
      backgrounds: {
        stadium: '競技場',
        schoolSportsDay: '学校の運動会',
        shoppingStreet: '商店街',
        stationConcourse: '駅のコンコース',
        shrineApproach: '神社の参道',
        spaceStation: '宇宙ステーション',
      },
      changeBackground: {
        label: 'ゲームオーバーで背景を変える',
        description: '再開ごとに背景が変わります',
      },
      previewHint: 'プレビューは疑似リアクションで動きます(クリックでもリアクションになります)。ルールの秒数は固定です',
    },
  },
}
