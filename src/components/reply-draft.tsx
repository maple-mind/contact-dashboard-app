"use client";

import { useEffect, useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const MAX_NOTE_LENGTH = 500;

export function ReplyDraft({ inquiryId }: { inquiryId: string }) {
	const [note, setNote] = useState("");
	const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
		"idle",
	);

	const { completion, complete, isLoading, stop, error } = useCompletion({
		api: `/api/inquiries/${inquiryId}/reply-draft`,
	});

	// useCompletion は画面から消えても通信を止めないため、
	// 生成中に別の画面へ移動したら停止し、サーバー側の生成（課金）も止める
	useEffect(() => {
		return () => stop();
	}, [stop]);

	useEffect(() => {
		if (copyState !== "copied") {
			return;
		}

		const timer = setTimeout(() => setCopyState("idle"), 2000);

		return () => clearTimeout(timer);
	}, [copyState]);

	async function handleGenerate() {
		setCopyState("idle");
		await complete(note);
	}

	async function handleCopy() {
		setCopyState("idle");

		try {
			await navigator.clipboard.writeText(completion);
			setCopyState("copied");
		} catch {
			setCopyState("failed");
		}
	}

	return (
		<section className="mt-8">
			<h2 className="mb-2 font-medium">AI返信ドラフト</h2>
			<p className="text-muted-foreground mb-3 text-sm">
				AI が問い合わせ内容から返信メールの下書きを作成します。
				このアプリから送信はされません。
				コピーしてメールソフトに貼り付け、内容を確認・修正してから送信してください。
			</p>

			<label htmlFor="reply-note" className="mb-1 block text-sm">
				補足指示（任意）
			</label>
			<Textarea
				id="reply-note"
				value={note}
				onChange={(e) => setNote(e.target.value)}
				maxLength={MAX_NOTE_LENGTH}
				placeholder="例: 返金には対応できない旨を丁寧に伝える"
				disabled={isLoading}
			/>

			<div className="mt-2 flex justify-end gap-2">
				{isLoading && (
					<Button variant="outline" onClick={stop}>
						停止
					</Button>
				)}
				<Button onClick={handleGenerate} disabled={isLoading}>
					{isLoading ? "生成中..." : completion ? "再生成" : "ドラフトを生成"}
				</Button>
			</div>

			<p role="status" className="sr-only">
				{isLoading
					? "ドラフトを生成しています"
					: completion
						? "ドラフトの生成が完了しました"
						: ""}
			</p>

			{error && (
				<p className="text-destructive mt-2 text-sm" role="alert">
					ドラフトの生成に失敗しました。時間をおいて再度お試しください。
				</p>
			)}

			{completion && (
				<div className="mt-3">
					<div className="rounded border p-4 text-sm whitespace-pre-wrap">
						{completion}
					</div>
					<div className="mt-2 flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={handleCopy}
							disabled={isLoading}
						>
							コピー
						</Button>
						{copyState === "copied" && (
							<span role="status" className="text-muted-foreground text-sm">
								コピーしました
							</span>
						)}
						{copyState === "failed" && (
							<span role="alert" className="text-destructive text-sm">
								コピーできませんでした。手動で選択してコピーしてください。
							</span>
						)}
					</div>
				</div>
			)}
		</section>
	);
}
