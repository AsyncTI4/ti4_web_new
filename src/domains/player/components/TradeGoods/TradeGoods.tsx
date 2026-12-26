import { tn } from "@/i18n";
import { StoresGauge } from "../StoresGauge/StoresGauge";

type Props = {
  tg: number;
};

export function TradeGoods({ tg }: Props) {
  return (
    <StoresGauge
      iconSrc="/tg.png"
      accentRgb="var(--gd-yellow)"
      value={tg}
      label={tn(tg, "{count} trade good", "{count} trade goods")}
    />
  );
}
