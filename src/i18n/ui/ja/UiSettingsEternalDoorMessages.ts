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
        description: 'ONにすると、安全なドア2枚とハズレのドア1枚で見た目が変わります。OFFのときは、見た目では分かりません',
      },
      successSound: {
        label: '成功時の追加効果音(mp3)',
        description: 'ドアを突破したとき、既定の効果音に加えて鳴らします。空欄なら既定の効果音だけです',
      },
      failureSound: {
        label: '失敗時の追加効果音(mp3)',
        description: 'ハズレのドアに当たったとき、既定の効果音に加えて鳴らします。空欄なら既定の効果音だけです',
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
        description: 'ONにすると、ゲームオーバーからの再開ごとに、いまとは別の背景へ変わります(選んだ開始背景の設定は変わりません)',
      },
      previewHint: 'プレビューは疑似リアクションで動きます(クリックでもリアクションになります)。ルールの秒数は固定です',
    },
  },
}
