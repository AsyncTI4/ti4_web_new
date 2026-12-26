import { agendas } from "@/entities/data/agendas";
import { indexBy } from "@/entities/lookup/indexBy";

const agendasByAlias = indexBy(agendas, (agenda) => agenda.alias);

export const getAgendaData = (alias: string) => agendasByAlias.get(alias);
