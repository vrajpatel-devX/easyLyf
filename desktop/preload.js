"use strict";

/**
 * Renderer aur main process ke beech ka safe bridge.
 *
 * App abhi poori tarah fetch() par chalti hai, isliye kuch expose karne ki zarurat nahi.
 * Ye flag sirf isliye hai taki UI code chaahe to "browser vs desktop" detect kar sake.
 * Future me native notification / file dialog chahiye to yahan methods add karo.
 */

const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("easyLyfDesktop", {
  isDesktop: true,
  platform: process.platform,
  version: process.env.npm_package_version || "1.0.0",
});
