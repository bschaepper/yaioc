"use strict";

const fs = require("node:fs");
const path = require("node:path");

const Resolver = require("./Resolver");
const ReflectionUtils = require("./ReflectionUtils");
const ValueAdapter = require("./ValueAdapter");
const DependencyResolvingAdapter = require("./DependencyResolvingAdapter");
const ConstructorAdapter = require("./ConstructorAdapter");
const Cache = require("./Cache");
const DependencyGraph = require("./DependencyGraph");
const DependencySchema = require("./DependencySchema");
const RegisterMethodsGuard = require("./RegisterMethodsGuard");


class Container {

    constructor(wrappedContainer) {
        this.adaptors = new Map();
        this.resolver = new Resolver(this, Container.getWrappedResolvers(wrappedContainer));
        RegisterMethodsGuard.guard(this);
    }

    static getWrappedResolvers(wrappedContainer) {
        if (!wrappedContainer) {
            return [];
        }

        if (!Array.isArray(wrappedContainer)) {
            return [wrappedContainer.resolver];
        }

        return wrappedContainer.map((container) => container.resolver);
    }

    register(name, object) {
        if (ReflectionUtils.isConstructor(object, name)) {
            this.registerConstructor(Resolver.toLowerCamelCase(name), object);
        }

        this.registerValue(name, object);
    }

    registerConstructor(name, constructorFunction, dependencyNames) {
        this.registerAdaptor(name, new ConstructorAdapter(name, constructorFunction, dependencyNames));
    }

    registerValue(name, object) {
        this.registerAdaptor(name, new ValueAdapter(object));
    }

    registerFactory(name, factory, dependencyNames) {
        this.registerAdaptor(name, new DependencyResolvingAdapter(name, factory, dependencyNames));
    }

    registerAdaptor(name, adaptor) {
        if (typeof adaptor === "function") {
            adaptor = {getComponentInstance: adaptor};
        }

        this.adaptors.set(name, adaptor);
    }

    getRegisteredNames() {
        const names = [...this.adaptors.keys()];

        return names;
    }

    cache() {
        const InstanceClass = Object.getPrototypeOf(this).constructor;
        const container = new InstanceClass(this);
        Cache.call(container, this);
        this.cache = container.cache;
        return container;
    }

    get(name, target) {
        return this.resolver.get(name, target);
    }

    lookup(name) {
        return this.adaptors.get(name);
    }

    getDependencyGraph(dependencyName) {
        return new DependencyGraph(this.resolver, dependencyName);
    }

    getDependencySchema() {
        return new DependencySchema(this.resolver);
    }

    scanComponents(pattern) {
        // later registrations replace earlier ones of the same name, so the order must not depend on the file system
        const files = fs.globSync(pattern).map((file) => path.resolve(file)).sort();

        for (const file of files) {
            const component = require(file);
            const name = Container.getComponentName(component, file);

            this.register(name, component);
        }
    }

    static getComponentName(component, file) {
        if (component.name) {
            return component.name;
        }

        return path.parse(file).name;
    }
}

module.exports = Container;
