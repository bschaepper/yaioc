"use strict";

const chai = require("chai");
const expect = chai.expect;

const TargetFunction = require("./TestMocks").TargetFunction;
const TargetClass = require("./TestMocks").TargetClass;

const ReflectionUtils = require("../ReflectionUtils");


describe("Reflection Utils Test", () => {

    describe("getDependencyNames", () => {

        it("should return empty list if no dependencies found", () => {

            const names = ReflectionUtils.getDependencyNames(() => {
            });

            expect(names).to.be.an("array");
            expect(names.length).to.be.eql(0);
        });

        it("should return names of dependencies found", () => {

            const names = ReflectionUtils.getDependencyNames(TargetFunction);

            expect(names).to.be.eql(["dependencyOne", "dependencyTwo"]);
        });

        it("should return names of dependencies found in class", () => {

            const names = ReflectionUtils.getDependencyNames(TargetClass);

            expect(names).to.be.eql(["dependencyOne", "dependencyTwo"]);
        });

        [
            ["arrow function without parentheses", foo => foo],
            ["async arrow function without parentheses", async foo => foo],
            ["default value", (foo = 5) => foo],
            ["default value with call", (foo = Math.max(1, 2)) => foo],
            ["default value with arrow function", (foo = (a, b) => [a, b]) => foo],
            ["default value with brackets in string", (foo = "),(") => foo],
            ["default value with comment marker in string", (foo = "http://example.com") => foo],
            ["trailing comma", (foo,) => foo],
            ["comment", (foo /* , bar) */) => foo],
            ["class accessing this.constructor before its constructor", class {
                getName() {
                    return this.constructor.name;
                }

                constructor(foo) {
                    this.foo = foo;
                }
            }]
        ].forEach(([description, target]) => {

            it(`should return dependency name for ${description}`, () => {
                const names = ReflectionUtils.getDependencyNames(target);

                expect(names).to.be.eql(["foo"]);
            });

        });

        it("should return all names when default values contain commas", () => {
            const target = (foo = [1, 2], bar = { a: 1, b: 2 }, baz) => [foo, bar, baz];

            const names = ReflectionUtils.getDependencyNames(target);

            expect(names).to.be.eql(["foo", "bar", "baz"]);
        });

        it("should return empty list for class without constructor accessing this.constructor", () => {
            class WithoutConstructor {
                getName(suffix) {
                    return this.constructor.name.concat(suffix);
                }
            }

            const names = ReflectionUtils.getDependencyNames(WithoutConstructor);

            expect(names).to.be.eql([]);
        });

    });

    describe("isConstructor", () => {

        it("should return true for a pascal case function", () => {

            const isConstructor = ReflectionUtils.isConstructor(TargetFunction, TargetFunction.name);

            expect(isConstructor).to.be.eql(true);
        });

        it("should return true for a class", () => {

            const isConstructor = ReflectionUtils.isConstructor(TargetClass, TargetClass.name);

            expect(isConstructor).to.be.eql(true);

        });

        it("should return true for a pascal case function with number in name", () => {

            const isConstructor = ReflectionUtils.isConstructor(TargetFunction, TargetFunction.name + "1");

            expect(isConstructor).to.be.eql(true);
        });

        it("should return true for a class with number in name", () => {

            const isConstructor = ReflectionUtils.isConstructor(TargetClass, TargetClass.name + "12");

            expect(isConstructor).to.be.eql(true);

        });

        it("should return false for a lower case function", () => {

            const isConstructor = ReflectionUtils.isConstructor(TargetFunction, "foo");

            expect(isConstructor).to.be.eql(false);
        });

        it("should return false for non-function thing", () => {

            const isConstructor = ReflectionUtils.isConstructor({}, "Foo");

            expect(isConstructor).to.be.eql(false);
        });

    });

    describe("createInstance", () => {

        it("should return instance of given function", () => {

            const instance = ReflectionUtils.createInstance(TargetFunction);

            expect(instance).to.be.instanceOf(TargetFunction);
        });

        it("should return instance of given class", () => {

            const instance = ReflectionUtils.createInstance(TargetClass);

            expect(instance).to.be.instanceOf(TargetClass);
        });

        it("should return instance of given function with arguments", () => {
            const argumentList = ["foo", "bar"];

            const instance = ReflectionUtils.createInstance(TargetFunction, argumentList);

            expect(instance.dependencyOne).to.be.eql(argumentList[0]);
            expect(instance.dependencyTwo).to.be.eql(argumentList[1]);
        });

        it("should return instance of given class with arguments", () => {
            const argumentList = ["foo", "bar"];

            const instance = ReflectionUtils.createInstance(TargetClass, argumentList);

            expect(instance.dependencyOne).to.be.eql(argumentList[0]);
            expect(instance.dependencyTwo).to.be.eql(argumentList[1]);
        });

    });

});
