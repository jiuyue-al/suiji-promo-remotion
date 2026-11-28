// 字体：思源黑体（Noto Sans SC，可变字重）+ Inter（西文与数字）
// 都是本地 npm 包，不依赖网络。渲染前把所有字形子集预载完，避免掉字。
import '@fontsource-variable/noto-sans-sc';
import '@fontsource-variable/inter';
import {continueRender, delayRender} from 'remotion';

const handle = delayRender('Loading Noto Sans SC + Inter');

const loadAll = async () => {
  await new Promise((r) => setTimeout(r, 0));
  const faces = Array.from(document.fonts).filter((f) =>
    /Noto Sans SC|Inter/.test(f.family),
  );
  await Promise.all(faces.map((f) => f.load().catch(() => null)));
  await document.fonts.ready;
};

loadAll()
  .then(() => continueRender(handle))
  .catch((err) => {
    console.error(err);
    continueRender(handle);
  });
