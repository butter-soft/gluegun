import { patchUnityLibraryAndroid } from "./patch-unity-library-android";
import { patchUnityLibraryIos } from "./patch-unity-library-ios";

export type PatchUnityLibraryOptions = {
  androidExport?: string;
  iosExport?: string;
};

export const patchUnityLibrary = (options: PatchUnityLibraryOptions = {}) => {
  patchUnityLibraryAndroid({ androidExport: options.androidExport });
  patchUnityLibraryIos({ iosExport: options.iosExport });
};
