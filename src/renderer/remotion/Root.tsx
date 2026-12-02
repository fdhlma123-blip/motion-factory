import { Composition } from 'remotion';
import { MainComposition } from './MainComposition';

export interface SceneData {
  id: number;
  type: string;
  duration: number;
  start: number;
  end: number;
  narration?: string;
}

export interface MainProps {
  scenes: SceneData[];
  title: string;
  accent: string;
  totalFrames: number;
}

export const RemotionRoot: React.FC = () => (
  <Composition<MainProps>
    id="Main"
    component={MainComposition}
    durationInFrames={1800}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{ scenes: [], title: '', accent: '#22d3ee', totalFrames: 1800 }}
    calculateMetadata={({ props }) => ({
      durationInFrames: Math.max(30, Math.round(props.totalFrames || 1800)),
    })}
  />
);
