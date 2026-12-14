import { isAllowedApiUrl } from "@/src/constants/config";

describe("isAllowedApiUrl", () => {
  it.each([
    "https://lab.vallegrande.edu.pe/canete-seguro",
    "http://192.168.18.22:9000",
    "http://10.0.2.2:9000",
    "http://localhost:9000",
  ])("acepta %s", (url) => expect(isAllowedApiUrl(url)).toBe(true));

  it.each(["http://lab.vallegrande.edu.pe/canete-seguro", "http://8.8.8.8", "ftp://192.168.1.2"])(
    "rechaza %s",
    (url) => expect(isAllowedApiUrl(url)).toBe(false),
  );
});
