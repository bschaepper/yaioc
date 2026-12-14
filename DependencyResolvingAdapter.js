"use strict";

const ReflectionUtils = require("./ReflectionUtils");

// Shared by all adapters, as a circular reference can span several containers. Resolution is synchronous.
const resolutionStack = [];


class DependencyResolvingAdapter {

    constructor(name, factory, dependencyNames) {
        this.name = name;
        this.factoryCallback = factory;
        this.dependencyNames = dependencyNames || ReflectionUtils.getDependencyNames(factory);
    }

    getComponentInstance(container) {
        const dependencies = this.resolveDependencies(container);
        return this.factoryCallback.apply(null, dependencies);
    }

    resolveDependencies(container) {
        this.checkCircularReference();
        resolutionStack.push(this);

        try {
            const dependencies = this.lookupDependencies(container);
            dependencies.forEach(this.checkDependency, this);

            return dependencies;
        } finally {
            resolutionStack.pop();
        }
    }

    checkCircularReference() {
        const stackIndex = resolutionStack.indexOf(this);

        if (stackIndex !== -1) {
            const trace = [...resolutionStack.slice(stackIndex), this].map((adapter) => adapter.name).join(" -> ");
            throw new Error("circular reference detected: " + trace);
        }
    }

    lookupDependencies(container) {
        return this.dependencyNames.map((dependency) => container.get(dependency, this.name));
    }

    checkDependency(dependency, index) {
        if (dependency === undefined) {
            const dependencyName = this.dependencyNames[index];
            throw new Error("Could not satisfy dependency '" + dependencyName + "' required by '" + this.name + "'");
        }
    }

}

module.exports = DependencyResolvingAdapter;
