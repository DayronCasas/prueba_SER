import { API_BASE_URL } from "@/src/constants/config";
import { openEventStream, setUnauthorizedHandler } from "@/src/services/api/api-client";
import { requireObject, requireString } from "@/src/utils/contract";

type Listener = (event: Record<string, unknown>) => void;

class MockEventSource {
  static instances: MockEventSource[] = [];
  listeners: Record<string, Listener> = {};
  closed = false;

  constructor(
    public url: string,
    public options: { headers: Record<string, string> },
  ) {
    MockEventSource.instances.push(this);
  }
  addEventListener(type: string, listener: Listener) {
    this.listeners[type] = listener;
  }
  removeAllEventListeners() {
    this.listeners = {};
  }
  close() {
    this.closed = true;
  }
}

jest.mock("react-native-sse", () => ({
  __esModule: true,
  default: function EventSource(url: string, options: { headers: Record<string, string> }) {
    return new MockEventSource(url, options);
  },
}));

const open = (onEvent = jest.fn()) => {
  const close = openEventStream("/api/x/stream", {
    token: "t-1",
    event: "message",
    parse: (data) => requireString(requireObject(data, "mensaje"), "id"),
    onEvent,
  });
  return { close, onEvent };
};
const last = () => MockEventSource.instances[MockEventSource.instances.length - 1];

describe("openEventStream", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    MockEventSource.instances = [];
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    setUnauthorizedHandler(null);
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it("usa la URL base y el token del cliente", () => {
    const { close } = open();
    expect(last().url).toBe(`${API_BASE_URL}/api/x/stream`);
    expect(last().options.headers.Authorization).toBe("Bearer t-1");
    close();
  });

  it("entrega los eventos válidos y descarta los que no cumplen el contrato", () => {
    const { close, onEvent } = open();
    last().listeners.message({ data: '{"id":"m-1"}' });
    last().listeners.message({ data: '{"id":7}' });
    last().listeners.message({ data: "{no-json" });
    last().listeners.message({ data: null });
    expect(onEvent.mock.calls).toEqual([["m-1"]]);
    close();
  });

  it("reconecta con espera creciente y la reinicia al abrir", () => {
    const { close } = open();
    last().listeners.error({ type: "error", xhrStatus: 0 });
    expect(MockEventSource.instances[0].closed).toBe(true);
    jest.advanceTimersByTime(2_999);
    expect(MockEventSource.instances).toHaveLength(1);
    jest.advanceTimersByTime(1);
    expect(MockEventSource.instances).toHaveLength(2);

    last().listeners.error({ type: "error", xhrStatus: 0 });
    jest.advanceTimersByTime(5_999);
    expect(MockEventSource.instances).toHaveLength(2);
    jest.advanceTimersByTime(1);
    expect(MockEventSource.instances).toHaveLength(3);

    last().listeners.open({ type: "open" });
    last().listeners.error({ type: "error", xhrStatus: 0 });
    jest.advanceTimersByTime(3_000);
    expect(MockEventSource.instances).toHaveLength(4);
    close();
  });

  it("cerrar cancela la reconexión pendiente", () => {
    const { close } = open();
    last().listeners.error({ type: "error", xhrStatus: 0 });
    close();
    jest.advanceTimersByTime(60_000);
    expect(MockEventSource.instances).toHaveLength(1);
  });

  it("un 401 del stream cierra la sesión como cualquier petición", () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    const { close } = open();
    last().listeners.error({ type: "error", xhrStatus: 500, message: "" });
    expect(onUnauthorized).not.toHaveBeenCalled();
    jest.advanceTimersByTime(3_000);
    last().listeners.error({ type: "error", xhrStatus: 401, message: '{"message":"Cuenta inhabilitada"}' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized.mock.calls[0][0]).toMatchObject({ status: 401, message: "Cuenta inhabilitada" });
    close();
  });
});
