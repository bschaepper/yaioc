"use strict";

function Cache(container) {
    this.cache = () => this;

    this.registerAdaptor = (name, adaptor) => {
        if (typeof adaptor === "function") {
            adaptor = { getComponentInstance: adaptor };
        }

        let cached;
        let isCached = false;
        return container.registerAdaptor(name, {
            dependencyNames: adaptor.dependencyNames,
            getComponentInstance: (container, target) => {
                if (!isCached) {
                    cached = adaptor.getComponentInstance(container, target);
                    isCached = true;
                }

                return cached;
            }
        });
    };
}

module.exports = Cache;
