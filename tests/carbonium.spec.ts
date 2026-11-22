import { test, expect, Page } from "@playwright/test";
import { readFileSync } from "fs";
import path from "path";

declare global {
  function $(
    selector: string,
    parent?: Document | ShadowRoot | HTMLElement
  ): any;
}

const bundleUrl =
  "data:text/javascript;base64," +
  readFileSync(path.resolve("./dist/bundle.min.js")).toString("base64");

function getFirstClassAndText(page: Page) {
  return page.evaluate(() => {
    const divs = document.getElementsByTagName("div");
    return [
      divs[0].classList.contains("some-class"),
      divs[5].classList.contains("some-class"),
      divs[0].textContent,
      divs[5].textContent,
    ] as [boolean, boolean, string | null, string | null];
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto("about:blank");
  await page.evaluate(async (url) => {
    window.$ = (await import(url)).$;
    document.body.innerHTML = "";
    for (let i = 0; i < 6; i++) {
      const div = document.createElement("div");
      div.textContent = `item${i}`;
      document.body.appendChild(div);
    }
  }, bundleUrl);
});

test.describe("$", () => {
  test("textContent one element", async ({ page }) => {
    const text = await page.evaluate(() => {
      $("div:first-child").textContent = "hello";
      return document.getElementsByTagName("div")[0].textContent;
    });
    expect(text).toBe("hello");
  });

  test("textContent one element with type", async ({ page }) => {
    const text = await page.evaluate(() => {
      const div = $("div:first-child");
      div.textContent = "hello";
      return document.getElementsByTagName("div")[0].textContent;
    });
    expect(text).toBe("hello");
  });

  test("textContent all elements", async ({ page }) => {
    const text = await page.evaluate(() => {
      $("div").textContent = "hello";
      return document.body.textContent;
    });
    expect(text).toBe("hellohellohellohellohellohello");
  });

  test("length", async ({ page }) => {
    const length = await page.evaluate(() => {
      return $("div").length;
    });
    expect(length).toBe(6);
  });

  test("forEach", async ({ page }) => {
    const texts = await page.evaluate(() => {
      const divs = $("div");
      divs.forEach((div: HTMLElement, i: number) => {
        div.textContent = `div ${i}`;
      });
      return [divs[0].textContent, divs[5].textContent];
    });
    expect(texts[0]).toBe("div 0");
    expect(texts[1]).toBe("div 5");
  });

  test("for of", async ({ page }) => {
    const texts = await page.evaluate(() => {
      const divs = $("div");
      let i = 0;
      for (const div of divs) {
        (div as HTMLElement).textContent = `div ${i++}`;
      }
      return [divs[0].textContent, divs[5].textContent];
    });
    expect(texts[0]).toBe("div 0");
    expect(texts[1]).toBe("div 5");
  });

  test("setAttribute all elements", async ({ page }) => {
    const attrs = await page.evaluate(() => {
      $("div").setAttribute("aria-label", "List item");
      const divs = document.getElementsByTagName("div");
      return [
        divs[0].getAttribute("aria-label"),
        divs[1].getAttribute("aria-label"),
        divs[5].getAttribute("aria-label"),
      ];
    });
    expect(attrs[0]).toBe("List item");
    expect(attrs[1]).toBe("List item");
    expect(attrs[2]).toBe("List item");
  });

  test("filter", async ({ page }) => {
    const text = await page.evaluate(() => {
      $("div").filter(
        (el: HTMLElement) => el.textContent == "item1"
      ).textContent = "hello";
      return document.body.textContent;
    });
    expect(text).toBe("item0helloitem2item3item4item5");
  });

  test("class add method", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div").classList.add("some-class");
      const divs = document.getElementsByTagName("div");
      return [
        divs[0].classList.contains("some-class"),
        divs[5].classList.contains("some-class"),
      ];
    });
    expect(results[0]).toBeTruthy();
    expect(results[1]).toBeTruthy();
  });

  test("rel add and contains method", async ({ page }) => {
    const results = await page.evaluate(() => {
      document.body.innerHTML = "<a href='#'>1</a><a href='#'>2</a>";
      $("a").relList.add("noopener");
      return [
        $("a").relList.contains("noopener"),
        $("a").relList.contains("other"),
        document.querySelectorAll("a[rel=noopener]").length,
      ];
    });
    expect(results).toEqual([true, false, 2]);
  });

  test("class value property", async ({ page }) => {
    const value = await page.evaluate(() => {
      $("div").classList.add("some-class");
      const divs = document.getElementsByTagName("div");
      return divs[0].classList.value;
    });
    expect(value).toBe("some-class");
  });

  test("class add method and textContent property", async ({ page }) => {
    await page.evaluate(() => {
      $("div:first-child").classList.add("some-class").textContent = "hello";
    });
    const results = await getFirstClassAndText(page);
    expect(results[0]).toBeTruthy();
    expect(results[1]).toBeFalsy();
    expect(results[2]).toBe("hello");
    expect(results[3]).toBe("item5");
  });

  test("filter and class add method and textContent property", async ({
    page,
  }) => {
    await page.evaluate(() => {
      $("div")
        .filter((el: HTMLElement) => el.textContent == "item0")
        .classList.add("some-class").textContent = "hello";
    });
    const results = await getFirstClassAndText(page);
    expect(results[0]).toBeTruthy();
    expect(results[1]).toBeFalsy();
    expect(results[2]).toBe("hello");
    expect(results[3]).toBe("item5");
  });

  test("filter and style setProperty method and textContent property", async ({
    page,
  }) => {
    const results = await page.evaluate(() => {
      $("div")
        .filter((el: HTMLElement) => el.textContent == "item0")
        .style.setProperty("--leftmargin", "10px").textContent = "hello";
      const divs = document.getElementsByTagName("div");
      return [
        divs[0].style.getPropertyValue("--leftmargin"),
        divs[5].style.getPropertyValue("--leftmargin"),
        divs[0].textContent,
        divs[5].textContent,
      ];
    });
    expect(results[0]).toBe("10px");
    expect(results[1]).toBe("");
    expect(results[2]).toBe("hello");
    expect(results[3]).toBe("item5");
  });

  test("combined", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div")
        .forEach(
          (el: HTMLElement) =>
            (el.title = `A div with content ${el.textContent}`)
        )
        .setAttribute("aria-label", "List item")
        .filter((el: HTMLElement) => el.textContent == "item1").textContent =
        "hello";
      const divs = document.getElementsByTagName("div");
      return [
        divs[0].getAttribute("aria-label"),
        divs[5].getAttribute("aria-label"),
        divs[0].getAttribute("title"),
        divs[5].getAttribute("title"),
        document.body.textContent,
      ];
    });
    expect(results[0]).toBe("List item");
    expect(results[1]).toBe("List item");
    expect(results[2]).toBe("A div with content item0");
    expect(results[3]).toBe("A div with content item5");
    expect(results[4]).toBe("item0helloitem2item3item4item5");
  });

  test("textContent empty list", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div.non-existent").textContent = "hello";
      return [$("div.non-existent").length, document.body.textContent];
    });
    expect(results[0]).toBe(0);
    expect(results[1]).toBe("item0item1item2item3item4item5");
  });

  test("setAttribute empty list", async ({ page }) => {
    const labelled = await page.evaluate(() => {
      $("div.non-existent").setAttribute("aria-label", "List item");
      return document.querySelectorAll("[aria-label]").length;
    });
    expect(labelled).toBe(0);
  });

  test("call element specific function", async ({ page }) => {
    const results = await page.evaluate(() => {
      const input = document.createElement("input");
      input.value = "some text";
      document.querySelector("div:first-child")!.appendChild(input);
      $("input").select();
      return [
        input.selectionStart,
        input.selectionEnd,
        document.activeElement == input,
      ] as [number | null, number | null, boolean];
    });
    expect(results[0]).toBe(0);
    expect(results[1]).toBe("some text".length);
    expect(results[2]).toBeTruthy();
  });

  test("addEventListener", async ({ page }) => {
    const fired = await page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          $("div:first-child").addEventListener("click", () => resolve(true));
          $("div:first-child").click();
        })
    );
    expect(fired).toBe(true);
  });

  test("canvas", async ({ page }) => {
    const pixel = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      $("div:nth-child(1)").appendChild(canvas);
      const ctx = $("canvas").getContext("2d", { alpha: false });
      ctx.fillStyle = "#ff0000";
      ctx.fillRect(0, 0, 100, 100);
      return Array.from(ctx.getImageData(50, 50, 1, 1).data) as number[];
    });
    expect(pixel).toEqual([255, 0, 0, 255]);
  });

  test("style set/get", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div:nth-child(1)").style.color = "red";
      const divs = document.getElementsByTagName("div");
      return [
        $("div:nth-child(1)").style.color,
        divs[0].style.color,
        divs[1].style.color,
        document.body.style.color,
      ];
    });
    expect(results).toEqual(["red", "red", "", ""]);
  });

  test("style set all elements", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div").style.left = "40px";
      const divs = document.getElementsByTagName("div");
      return [divs[0].style.left, divs[5].style.left, document.body.style.left];
    });
    expect(results).toEqual(["40px", "40px", ""]);
  });

  test("style methods return values", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div").style.color = "red";
      return [
        $("div").style.getPropertyValue("color"),
        $("div").style.removeProperty("color"),
        document.getElementsByTagName("div")[5].style.color,
      ];
    });
    expect(results).toEqual(["red", "red", ""]);
  });

  test("classList contains returns a boolean", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div:first-child").classList.add("some-class");
      return [
        $("div").classList.contains("some-class"),
        $("div").classList.contains("other-class"),
      ];
    });
    expect(results).toEqual([true, false]);
  });

  test("classList value set all elements", async ({ page }) => {
    const results = await page.evaluate(() => {
      $("div").classList.value = "a b";
      const divs = document.getElementsByTagName("div");
      return [divs[0].className, divs[5].className, document.body.className];
    });
    expect(results).toEqual(["a b", "a b", ""]);
  });

  test("classList references are independent", async ({ page }) => {
    const results = await page.evaluate(() => {
      const first = $("div:first-child").classList;
      $("div:last-child").classList.add("last");
      first.add("first");
      const divs = document.getElementsByTagName("div");
      return [divs[0].className, divs[5].className];
    });
    expect(results).toEqual(["first", "last"]);
  });

  test("falsy property values", async ({ page }) => {
    const results = await page.evaluate(() => {
      document.body.innerHTML = "<input>";
      return [$("input").value, $("input").disabled, $("input").tabIndex];
    });
    expect(results).toEqual(["", false, 0]);
  });

  test("method returning null", async ({ page }) => {
    const result = await page.evaluate(() =>
      $("div").getAttribute("data-missing")
    );
    expect(result).toBeNull();
  });

  test("index and length are the list's", async ({ page }) => {
    const results = await page.evaluate(() => {
      document.body.innerHTML =
        "<form><input><input></form><select><option>1</option></select>";
      return [$("form")[0].tagName, $("form").length, $("select")[0].tagName];
    });
    expect(results).toEqual(["FORM", 1, "SELECT"]);
  });

  test("property of empty list", async ({ page }) => {
    const results = await page.evaluate(() => {
      document.body.id = "body";
      return [
        $(".non-existent").id === undefined,
        $(".non-existent").textContent === undefined,
        $(".non-existent").classList.add("some-class").length,
        $(".non-existent").style.setProperty("color", "red").length,
        document.body.className,
        document.body.style.color,
      ];
    });
    expect(results).toEqual([true, true, 0, 0, "", ""]);
  });

  test("array methods returning values", async ({ page }) => {
    const results = await page.evaluate(() => {
      const divs = $("div");
      return [
        divs.some((el: HTMLElement) => el.textContent == "item3"),
        divs.indexOf(document.getElementsByTagName("div")[2]),
        divs.map((el: HTMLElement) => el.textContent).join(","),
        divs.map((el: HTMLElement) => el.textContent).length,
        divs.find((el: HTMLElement) => el.textContent == "item4").textContent,
        [...divs.entries()].length,
      ];
    });
    expect(results).toEqual([
      true,
      2,
      "item0,item1,item2,item3,item4,item5",
      6,
      "item4",
      6,
    ]);
  });

  test("reverse", async ({ page }) => {
    const results = await page.evaluate(() => {
      const reversed = $("div").reverse();
      return [
        reversed[0].textContent,
        reversed.textContent,
        "0" in document.getElementsByTagName("div")[0],
      ];
    });
    expect(results).toEqual(["item5", "item5", false]);
  });

  test("detached method", async ({ page }) => {
    const count = await page.evaluate(() => {
      const remove = $("div").remove;
      remove();
      return document.getElementsByTagName("div").length;
    });
    expect(count).toBe(0);
  });

  test("parentNode", async ({ page }) => {
    const count = await page.evaluate(() => {
      document.body.innerHTML = "<p><span></span></p><span></span>";
      return $("span", document.querySelector("p")!).length;
    });
    expect(count).toBe(1);
  });

  test("Parse HTML", async ({ page }) => {
    const results = await page.evaluate(() => {
      const div$ = $("<div class='a1'>b1</div>");
      const hasClass = div$.classList.contains("a1");
      $("div:first-child").appendChild(div$[0]);
      return [hasClass, $(".a1").length, $(".a1").textContent];
    });
    expect(results[0]).toBe(true);
    expect(results[1]).toBe(1);
    expect(results[2]).toBe("b1");
  });

  test("Parse HTML with multiple elements", async ({ page }) => {
    const results = await page.evaluate(() => {
      const items = $(" <li>1</li><li>2</li>");
      return [items.length, items[1].textContent, $("<td>x</td>")[0].tagName];
    });
    expect(results).toEqual([2, "2", "TD"]);
  });

  test("Set", async ({ page }) => {
    const result = await page.evaluate(() => {
      const set = new Set(["1a", "2a", "3a"]);
      let result = "";
      set.forEach((item) => {
        result += `[${item}]`;
      });
      return result;
    });
    expect(result).toBe("[1a][2a][3a]");
  });

  test("Custom Element", async ({ page }) => {
    const results = await page.evaluate(() => {
      let connected = false;
      class GolInfo extends HTMLElement {
        connectedCallback() {
          $("nnn").addEventListener("click", () => {
            console.log("click");
          });
          connected = true;
        }
      }
      customElements.define("gol-info", GolInfo);
      const i = document.createElement("gol-info");
      document.body.appendChild(i);
      return [connected, i instanceof GolInfo] as [boolean, boolean];
    });
    expect(results[0]).toBeTruthy();
    expect(results[1]).toBeTruthy();
  });
});
