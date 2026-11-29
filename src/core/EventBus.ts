// ============ 简单事件总线 ============

type Handler<T> = (payload: T) => void;

export class EventBus {
  private map = new Map<string, Set<Handler<unknown>>>();

  on<T>(event: string, handler: Handler<T>): () => void {
    if (!this.map.has(event)) this.map.set(event, new Set());
    this.map.get(event)!.add(handler as Handler<unknown>);
    return () => this.map.get(event)?.delete(handler as Handler<unknown>);
  }

  emit<T>(event: string, payload: T): void {
    this.map.get(event)?.forEach((h) => (h as Handler<T>)(payload));
  }
}
