import React from "react";
import { cdnImage } from "@/entities/data/cdnImage";
import { useFactionTokenImage } from "@/hooks/useFactionTokenImage";
import { t } from "@/i18n";

type ControlTokenProps = {
  colorAlias: string;
  faction?: string;
  style?: React.CSSProperties;
};

export const ControlToken = ({
  colorAlias,
  faction,
  style,
}: ControlTokenProps) => {
  const factionUrl = useFactionTokenImage(faction);
  return (
    <div style={style}>
      <div style={{ position: "relative" }}>
        <img
          src={cdnImage(`/command_token/control_${colorAlias}.png`)}
          alt={t("{faction} control token", { faction: faction || "control" })}
        />
        {faction && factionUrl && (
          <img
            src={factionUrl}
            alt={t("{faction} faction", { faction })}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -55%)",
              height: "40px",
              zIndex: 1,
            }}
          />
        )}
      </div>
    </div>
  );
};

export const SmallControlToken = ({
  colorAlias,
  faction,
  style,
}: ControlTokenProps) => {
  const factionUrl = useFactionTokenImage(faction);
  return (
    <div style={style}>
      <div style={{ position: "relative", height: "24px" }}>
        <img
          src={cdnImage(`/command_token/control_${colorAlias}.png`)}
          alt={t("{faction} control token", { faction: faction || "control" })}
          style={{ height: "24px" }}
        />
        {faction && factionUrl && (
          <img
            src={factionUrl}
            alt={t("{faction} faction", { faction })}
            style={{
              position: "absolute",
              marginTop: "4px",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -70%)",
              height: "20px",
              zIndex: 1,
            }}
          />
        )}
      </div>
    </div>
  );
};
