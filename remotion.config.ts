import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
// WebGL (three.js) на Windows стабильнее через ANGLE
Config.setChromiumOpenGlRenderer('angle');
Config.setConcurrency(4);
