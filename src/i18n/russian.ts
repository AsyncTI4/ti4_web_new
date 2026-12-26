import { translationsRu } from "@/entities/data/translationsRu";
import { translateGameData } from "./gameData";
import { messagesRu } from "./messagesRu";
import { setMessages } from "./translate";

export function activateRussian() {
  setMessages(messagesRu, "ru");
  translateGameData(translationsRu);
}
