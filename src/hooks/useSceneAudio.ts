import { useSyncExternalStore } from "react";
import { initialAudioState, sceneAudio } from "@/lib/sceneAudio";
export const useSceneAudio = () => useSyncExternalStore(sceneAudio.subscribe, sceneAudio.get, () => initialAudioState);
