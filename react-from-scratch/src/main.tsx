
// with react
//     ---------------------------  SECTION BEGIN ---------------------------
// import type { ReactNode } from "react";
// import { createRoot } from "react-dom/client";
// import { createElement } from 'react';

// import type { HTMLElementType } from "react";

//   const element = createElement(
//     "h1",
//     { title: "foo" },
//     "Hello"
//   );

//   const container = document.getElementById("root")
//   const root = createRoot(container!)
//   root.render(element)

//     ---------------------------  SECTION END ---------------------------


// without react
//     ---------------------------  SECTION BEGIN ---------------------------
// const container = document.getElementById("root")

// const element = {
//   type: "h1",
//   props: {
//     title: "foo",
//     children: "Hello",
//   },
// }

// const node = document.createElement(element.type)
// node["title"] = element.props.title

// const text = document.createTextNode("")
// text["nodeValue"] = element.props.children

// node.appendChild(text)
// container?.appendChild(node)
//     ---------------------------  SECTION END ---------------------------

// without react
//     ---------------------------  SECTION BEGIN ---------------------------
// const createTextElement = (text: string): DidactElementType => {
  
//   console.log('text create', text);
//   return {
//   type: "TEXT_ELEMENT",
//   props: {
//     nodeValue: text,
//     children: [],
//   },
// }};

// type PropType = Record<string, unknown> | null;

// type DidactElementType = { type: string; props: Record<string, unknown> };

// const createElement = (
//   type: string,
//   props?: PropType,
//   ...children: Array<DidactElementType | string>
// ): DidactElementType => {
//   console.log("### element", type, props, children);
//   return {
//     type,
//     props: {
//       ...props,
//       children: children.map((child) => {
//         // console.log('child', child, typeof child === "string");
//         return typeof child === "string" ? createTextElement(child as string) : child;
//       }),
//     },
//   };
// };

// const Didact = {
//   createElement,
// };

// // This didn't work with vite for some reason :(
// // /** @tsx Didact.createElement */
// // const element = (
// //   <div id="foo">
// //     <h1>bar</h1>

// //   </div>
// // )

// const render = (element: DidactElementType, container: Node) => {
//   let dom: Node;

//   if (element.type === 'TEXT_ELEMENT') {
//     dom = document.createTextNode("")
//   } else {
//     dom = document.createElement(element.type);
//   }

//   Object.keys(element.props).forEach((key) => {
//     if (key === 'children') {return; }

//     // @ts-expect-error
//     dom[key] = element.props[key]
//   });

//   (element.props?.children as unknown as DidactElementType[])?.forEach?.((child) => {
//     render(child, dom);
//   })
  
//   container.appendChild(dom);
// }

// const element = Didact.createElement(
//   "div",
//   { id: "foo" },
//   Didact.createElement("h1", null, "bar"),
//   // Didact.createElement("b")
// );

// const container = document.getElementById("root");

// render(element, container!);
//     ---------------------------  SECTION END ---------------------------



// without react but optimized 
// Problem -> we are recursing to all sub child of the dom, this can have
// performance issues with main thread being blocked unless rendering completes
//     ---------------------------  SECTION BEGIN ---------------------------

type WorkType = null | (() => void);

let nextUnitOfWork: WorkType = null


function workLoop(deadline: IdleDeadline) {
  let shouldYield = false
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(
      nextUnitOfWork
    )

    shouldYield = deadline.timeRemaining() < 1
  }

  requestIdleCallback(workLoop)
}


const createTextElement = (text: string): DidactElementType => {
  
  console.log('text create', text);
  return {
  type: "TEXT_ELEMENT",
  props: {
    nodeValue: text,
    children: [],
  },
}};

type PropType = Record<string, unknown> | null;

type DidactElementType = { type: string; props: Record<string, unknown> };

const createElement = (
  type: string,
  props?: PropType,
  ...children: Array<DidactElementType | string>
): DidactElementType => {
  console.log("### element", type, props, children);
  return {
    type,
    props: {
      ...props,
      children: children.map((child) => {
        // console.log('child', child, typeof child === "string");
        return typeof child === "string" ? createTextElement(child as string) : child;
      }),
    },
  };
};

const Didact = {
  createElement,
};

// This didn't work with vite for some reason :(
// /** @tsx Didact.createElement */
// const element = (
//   <div id="foo">
//     <h1>bar</h1>

//   </div>
// )

const render = (element: DidactElementType, container: Node) => {
  let dom: Node;

  if (element.type === 'TEXT_ELEMENT') {
    dom = document.createTextNode("")
  } else {
    dom = document.createElement(element.type);
  }

  Object.keys(element.props).forEach((key) => {
    if (key === 'children') {return; }

    // @ts-expect-error
    dom[key] = element.props[key]
  });

  (element.props?.children as unknown as DidactElementType[])?.forEach?.((child) => {
    render(child, dom);
  })
  
  container.appendChild(dom);
}

const element = Didact.createElement(
  "div",
  { id: "foo" },
  Didact.createElement("h1", null, "bar"),
  // Didact.createElement("b")
);

const container = document.getElementById("root");

render(element, container!);
    // ---------------------------  SECTION END ---------------------------
