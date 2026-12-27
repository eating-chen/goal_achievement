"use strict";

/**
 * Entry point that gathers the logic modules into one API:
 * core.js (status rules), tasks.js (identity/dedupe),
 * rate.js (achievement rate + rewards), ics.js (calendar import).
 * In the browser index.html loads those files first, in order,
 * and they build up window.GoalAchievement together.
 */
(function (root) {
  if (typeof module === "object" && module.exports) {
    module.exports = Object.assign(
      {},
      require("./core.js"),
      require("./tasks.js"),
      require("./rate.js"),
      require("./ics.js")
    );
  }
  root.GoalAchievement = root.GoalAchievement || {};
})(typeof self !== "undefined" ? self : this);
