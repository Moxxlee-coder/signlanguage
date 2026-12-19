import Translator from "@/components/Translator";
import { example } from "@backend/services/dictionary";

export default function Page() {
  return <Translator sample={example.th} />;
}
