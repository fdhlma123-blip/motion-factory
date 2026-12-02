import { Composition } from 'remotion';
import { MainComposition } from './MainComposition.js';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={MainComposition}
        durationInFrames={1800} // 60s @ 30fps
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
