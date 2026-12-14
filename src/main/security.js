// PyKNW ファイルの互換性を補助します。旧形式のコンテナも引き続き読み込めます。
// ただし、ファイルへの署名や改ざんチェックは行いません。
function packContainer(code) {
  return String(code ?? '');
}

function unpackContainer(rawText) {
  const raw = String(rawText ?? '');

  // 署名を必須とせず、旧バージョンの PyKNW で作成されたファイルを読み込みます。
  try {
    const data = JSON.parse(raw);
    if (data && data.format === 'pyknw-container' && typeof data.payload === 'string') {
      return {
        code: Buffer.from(data.payload, 'base64').toString('utf-8'),
        isContainer: true,
        savedAt: data.timestamp
      };
    }
  } catch (_) {
    // 通常の Python／テキストソースはコンテナではありません。
  }

  return { code: raw, isContainer: false };
}

module.exports = { packContainer, unpackContainer };
