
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
type DomElement = Node;

type FiberType = {
  element: DidactElementType; 
  dom?: Node;
  parentFiber: FiberType | null;
}

let nextUnitOfWork: FiberType | null = null;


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

const createDomElement = (element: DidactElementType): Node => {
  let dom: DomElement;

  if (element.type === 'TEXT_ELEMENT') {
    dom = document.createTextNode("")
  } else {
    dom = document.createElement(element.type);
  }

  Object.keys(element.props).forEach((key) => {
    if (key === 'children') {return; }

    // @ts-expect-error dynamic setting
    dom[key] = element.props[key]
  });

  return dom;
}

function findFiberFromDomNode () {
  
}

const render = (element: DidactElementType, container: Node) => {
  nextUnitOfWork = {
    element: element, 
    parentFiber: null,
  }

  
  // const domNode = createDomElement(element);

  // (element.props?.children as unknown as DidactElementType[])?.forEach?.((child) => {
  //   render(child, domNode);
  // })
  
  // container.appendChild(domNode);
}

function getNextSibling (node: DidactElementType) {
  const siblingArray = (node.props as unknown as { children: DidactElementType[]}).children;
  const elementIndex = siblingArray.findIndex((element) => element === node);

  return siblingArray[elementIndex + 1]
}



function performUnitOfWork(fiber: FiberType): FiberType {

  
  const domElement = createDomElement(fiber.element);
  fiber.parentDom?.appendChild(domElement)

  // check if it has a child
  const childElements = (fiber.element.props as unknown as { children: DidactElementType[]}).children;

  if (childElements.length > 0) {
    return {
      element: childElements[0],
      parentDom: domElement,
      parent: fiber.element,
      grandParentDom: fiber.parentDom
    }
  }

  const nextSibling = getNextSibling(fiber.element);

  // check if it has sibling
  if (nextSibling) {
    return {
      element: nextSibling,
      parent: fiber.parent,
      parentDom: fiber.parentDom,
      grandParentDom: fiber.parentDom
    }
  }

  let nextParent = fiber.parent;

  while (nextParent) {
    const uncleNode = getNextSibling(nextParent);
    if (uncleNode) {
      return {
        element: uncleNode,
        parent: nextParent.parent,
        parentDom: nextParent.grandParentDom,
      }
    }
  } 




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
