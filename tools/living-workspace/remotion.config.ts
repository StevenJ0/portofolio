import { Config } from '@remotion/cli/config';

// Headless rendering without a GPU-specific path; ANGLE works with Chrome headless shell on Windows.
Config.setChromiumOpenGlRenderer('angle');
Config.setVideoImageFormat('png');
