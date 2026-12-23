import { Component, type ReactNode } from "react";
export class LoadBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        This demo couldn’t load. Check your connection and{" "}
        <a href={location.href} onClick={() => location.reload()}>
          reload the page
        </a>
        .
      </p>
    ) : (
      this.props.children
    );
  }
}
