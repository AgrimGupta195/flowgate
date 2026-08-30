export class LoadBalancer {
  private counters: Map<string, number>;

  constructor() {
    this.counters = new Map();
  }

  getNextInstance(
    serviceName,
    instances,
  ) {
    if (!instances.length) {
      throw new Error(
        `No instances available for ${serviceName}`,
      );
    }

    const current =
      this.counters.get(serviceName) ?? 0;

    const instance =
      instances[
        current % instances.length
      ];

    this.counters.set(
      serviceName,
      current + 1,
    );

    return instance;
  }
}

module.exports =
  new LoadBalancer();