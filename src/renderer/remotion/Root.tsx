import { Composition } from 'remotion';
import { MainComposition } from './MainComposition';

export interface SceneData {
  id: number;
  type: string;
  duration: number;
  start: number;
  end: number;
}

export interface MainProps {
  scenes: SceneData[];
  title: string;
  accent: string;
}

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<MainProps>
        id="Main"
        component={MainComposition}
        durationInFrames={1800}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ scenes: [], title: '', accent: '#22d3ee' }}
      />
    </>
  );
};
