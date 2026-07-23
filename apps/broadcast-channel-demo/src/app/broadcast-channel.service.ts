import { Injectable, OnDestroy, computed, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface BroadcastDemoMessage {
  readonly id: string;
  readonly senderId: string;
  readonly senderName: string;
  readonly text: string;
  readonly sentAt: number;
  readonly kind: 'chat' | 'heartbeat';
}

interface Peer {
  readonly id: string;
  readonly name: string;
  readonly lastSeenAt: number;
}

@Injectable({ providedIn: 'root' })
export class BroadcastChannelService implements OnDestroy {
  private readonly channelName = 'angular-engineering-showcase';
  private readonly channel = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(this.channelName);
  private readonly incomingSubject = new Subject<BroadcastDemoMessage>();
  private readonly peerMap = signal<ReadonlyMap<string, Peer>>(new Map());
  private heartbeatId: number | undefined;

  readonly clientId = crypto.randomUUID();
  readonly clientName = `tab-${this.clientId.slice(0, 4)}`;
  readonly messages$: Observable<BroadcastDemoMessage> = this.incomingSubject.asObservable();
  readonly peers = computed(() => Array.from(this.peerMap().values()).sort((a, b) => a.id.localeCompare(b.id)));
  readonly leaderId = computed(() => this.peers()[0]?.id ?? this.clientId);
  readonly isLeader = computed(() => this.leaderId() === this.clientId);
  readonly supported = Boolean(this.channel);

  constructor() {
    this.rememberPeer(this.clientId, this.clientName);

    if (this.channel) {
      this.channel.onmessage = ({ data }: MessageEvent<BroadcastDemoMessage>) => {
        this.accept(data);
      };
      this.heartbeatId = window.setInterval(() => this.sendHeartbeat(), 1500);
      this.sendHeartbeat();
    }
  }

  post(text: string): void {
    const message = this.createMessage(text, 'chat');
    this.accept(message);
    this.channel?.postMessage(message);
  }

  ngOnDestroy(): void {
    if (this.heartbeatId) {
      window.clearInterval(this.heartbeatId);
    }
    this.channel?.close();
    this.incomingSubject.complete();
  }

  private sendHeartbeat(): void {
    const message = this.createMessage('heartbeat', 'heartbeat');
    this.accept(message);
    this.channel?.postMessage(message);
  }

  private accept(message: BroadcastDemoMessage): void {
    this.rememberPeer(message.senderId, message.senderName);
    if (message.kind === 'chat') {
      this.incomingSubject.next(message);
    }
  }

  private rememberPeer(id: string, name: string): void {
    const next = new Map(this.peerMap());
    const now = Date.now();
    next.set(id, { id, name, lastSeenAt: now });

    for (const [peerId, peer] of next.entries()) {
      if (now - peer.lastSeenAt > 5000) {
        next.delete(peerId);
      }
    }

    this.peerMap.set(next);
  }

  private createMessage(text: string, kind: BroadcastDemoMessage['kind']): BroadcastDemoMessage {
    return {
      id: crypto.randomUUID(),
      senderId: this.clientId,
      senderName: this.clientName,
      text,
      sentAt: Date.now(),
      kind,
    };
  }
}
