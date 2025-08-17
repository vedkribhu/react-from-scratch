// with react 
// import { createRoot } from 'react-dom/client';
// import { createElement } from 'react';

// export default function App() {
//   const element = createElement(
//     "h1",
//     { title: "foo" },
//     "Hello"
//   );

//   const container = document.getElementById("root")
//   const root = createRoot(container!)
//   root.render(element)
// }


// without react


export default function App() {
  const container = document.getElementById("root")

  const element = {
    type: "h1",
    props: {
      title: "foo",
      children: "Hello",
    },
  }
  

  const node = document.createElement(element.type)
  node["title"] = element.props.title

  const text = document.createTextNode("")
  text["nodeValue"] = element.props.children

  node.appendChild(text)
  container?.appendChild(node)
}