/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {Option, Text} from '@clayui/core';
import {SingleSelect} from '@liferay/object-js-components-web';
import React, {useEffect, useMemo} from 'react';

import {ActionError} from '../../ObjectActionContainer';

interface SingleSelectAIHubAgentProps {
	aiHubAgentDefinitions: AIHubAgentDefinition[];
	errors: ActionError;
	setCurrentObjectDefinitionFields: (values: ObjectField[]) => void;
	setValues: (values: Partial<ObjectAction>) => void;
	values: Partial<ObjectAction>;
}

type AIHubAgentOption = {
	description?: string;
	label: string;
	value: string;
};

function getInputFields(aiHubAgentDefinition?: AIHubAgentDefinition) {
	return (aiHubAgentDefinition?.inputVariables ?? []).map(
		({name}) =>
			({
				businessType: 'Text',
				label: {[Liferay.ThemeDisplay.getDefaultLanguageId()]: name},
				name,
				required: true,
			}) as ObjectField
	);
}

export function SingleSelectAIHubAgent({
	aiHubAgentDefinitions,
	errors,
	setCurrentObjectDefinitionFields,
	setValues,
	values,
}: SingleSelectAIHubAgentProps) {
	const agentExternalReferenceCode =
		values.parameters?.agentExternalReferenceCode;

	const aiHubAgentOptions = useMemo(
		() =>
			aiHubAgentDefinitions.map(
				({description, externalReferenceCode, title}) => ({
					description,
					label: title,
					value: externalReferenceCode,
				})
			),
		[aiHubAgentDefinitions]
	);

	useEffect(() => {
		setCurrentObjectDefinitionFields(
			getInputFields(
				aiHubAgentDefinitions.find(
					({externalReferenceCode}) =>
						externalReferenceCode === agentExternalReferenceCode
				)
			)
		);

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [agentExternalReferenceCode, aiHubAgentDefinitions]);

	return (
		<SingleSelect<AIHubAgentOption>
			className="lfr-object__action-builder-notification-then"
			disabled={values.system || !aiHubAgentOptions.length}
			error={errors.agentExternalReferenceCode}
			items={aiHubAgentOptions}
			onSelectionChange={(value) => {
				const aiHubAgentDefinition = aiHubAgentDefinitions.find(
					({externalReferenceCode}) => externalReferenceCode === value
				);

				if (!aiHubAgentDefinition) {
					return;
				}

				setValues({
					parameters: {
						agentExternalReferenceCode:
							aiHubAgentDefinition.externalReferenceCode,
						predefinedValues: getInputFields(
							aiHubAgentDefinition
						).map(({businessType, label, name}) => ({
							businessType,
							inputAsValue: false,
							label,
							name,
							value: '',
						})),
					},
				});
			}}
			placeholder={
				aiHubAgentOptions.length
					? Liferay.Language.get('choose-an-option')
					: Liferay.Language.get('no-agents-were-found')
			}
			required
			selectedKey={agentExternalReferenceCode}
		>
			{(item) => (
				<Option key={item.value} textValue={item.label}>
					<div className="lfr-objects__object-action-builder-when-option">
						<Text size={3} weight="semi-bold">
							{item.label}
						</Text>

						<Text aria-hidden color="secondary" size={2}>
							{item.description}
						</Text>
					</div>
				</Option>
			)}
		</SingleSelect>
	);
}
