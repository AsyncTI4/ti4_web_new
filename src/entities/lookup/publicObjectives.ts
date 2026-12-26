import { publicObjectives } from "@/entities/data/publicObjectives";
import { indexBy } from "@/entities/lookup/indexBy";

const objectivesByAlias = indexBy(publicObjectives, ({ alias }) => alias);

export const getPublicObjectiveData = (alias: string) =>
  objectivesByAlias.get(alias);
