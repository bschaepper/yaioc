"use strict";

const ParameterParser = require("./ParameterParser");

const IS_PASCAL_CASE = /^[A-Z][a-zA-Z0-9]*$/;


class ReflectionUtils {

    static isConstructor(functionToInspect, name) {
        return typeof functionToInspect === "function" && IS_PASCAL_CASE.test(name);
    }

    static getDependencyNames(targetFunction) {
        return ParameterParser.getParameterNames(targetFunction.toString());
    }

    static createInstance(constructor, argumentsList) {
        const constructorArguments = [null].concat(Array.prototype.slice.call(argumentsList || []));
        return new (Function.prototype.bind.apply(constructor, constructorArguments))();
    }

}

module.exports = ReflectionUtils;
