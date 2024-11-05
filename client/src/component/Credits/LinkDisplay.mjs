import React from "react";
import {inputButtonLinks, iconLinks, otherLinks} from "./credential.mjs";

const LinkDisplay = () => (
    <div>
        <h1>Credits</h1>

        <section>
            <h2>Icons</h2>
            <ul>
                {iconLinks.map((link, index) => (
                    <li key={index}>
                        Icons made by{" "}
                        <a href={link.url} title={link.name} target="_blank" rel="noopener noreferrer">
                            {link.name}
                        </a>
                    </li>
                ))}
            </ul>
        </section>

        <section>
            <h2>Buttons</h2>
            <ul>
                {inputButtonLinks.map((link, index) => (
                    <li key={index}>
                        The "{link.name}" style was generated using:{" "}
                        <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {link.url}
                        </a>
                    </li>
                ))}
            </ul>
        </section>

        <section>
            <h2>HTML, CSS, and JavaScript code</h2>
            <ul>
                {otherLinks.map((link, index) => (
                    <li key={index}>
                        What would I do without{" "}
                        <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {link.name}
                        </a>
                    </li>
                ))}
            </ul>
        </section>
    </div>
);

export default LinksDisplay;