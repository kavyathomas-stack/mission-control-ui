import React from "react";
import MissionControl from "./MissionControl";

import { ConvexProvider } from "convex/react";
import { convex } from "./convexClient";

function App() {
  return (
    <ConvexProvider client={convex}>
      <MissionControl />
    </ConvexProvider>
  );
}

export default App;
