"""Export the original network, exposing activations, and validate held-out examples."""
import argparse, base64, json, string
from pathlib import Path
import numpy as np
import onnxruntime
import torch
from torchvision.datasets import EMNIST
from emnist_classifier.model import ConvMLPClassifier, ModelConfig

class Inspectable(torch.nn.Module):
    def __init__(self, net):
        super().__init__()
        self.net = net
        for layer in net.modules():
            if isinstance(layer, torch.nn.ReLU):
                layer.inplace = False

    def forward(self, x):
        outputs = []
        for layer in self.net.features:
            x = layer(x)
            outputs.append(x)
        for index, layer in enumerate(self.net.classifier):
            x = layer(x)
            if index in (0, 2, 4):
                outputs.append(x)
        return tuple(outputs)

parser = argparse.ArgumentParser()
parser.add_argument('data')
parser.add_argument('checkpoint')
args = parser.parse_args()
target = Path('public/models')
target.mkdir(exist_ok=True, parents=True)
ck = torch.load(args.checkpoint, weights_only=True, map_location='cpu')
assert ck['model_config'] == ModelConfig().to_dict()
net = ConvMLPClassifier()
net.load_state_dict(ck['model_state_dict'])
model = Inspectable(net).eval()
keys = 'conv1 norm1 relu1 pool1 conv2 norm2 relu2 pool2 average flatten hidden logits'.split()
filename = target/'emnist.onnx'
torch.onnx.export(model, torch.zeros(1,1,28,28), filename, input_names=['image'], output_names=keys, opset_version=17,dynamo=False)
session = onnxruntime.InferenceSession(str(filename),providers=['CPUExecutionProvider'])
data = EMNIST(args.data, split='byclass', train=False)
labels = string.digits + string.ascii_uppercase + string.ascii_lowercase
assert data.classes == list(labels)
inputs = data.data[:512,None,:,:].float()/255
with torch.inference_mode():
    logits = net(inputs)
    verified = model(inputs[:64])
    torch.testing.assert_close(verified[-1], logits[:64])
error=0
for i in range(64):
    outputs=session.run(keys,{'image':inputs[i:i+1].numpy()})
    for layer,expected in zip(outputs,verified):
        np.testing.assert_allclose(layer,expected[i:i+1].numpy(),atol=1e-4,rtol=1e-4)
    error=max(error,float(np.max(np.abs(outputs[-1]-logits[i].numpy()))))
print('Epoch',ck['epoch'],'validated all 12 outputs on 64 samples, max logit error',error)
samples=[]
for char in '0378AgZ':
    # Choose recognizable real examples. These are inputs, never a prediction lookup.
    indices=(data.targets[:512]==labels.index(char)).nonzero().flatten()
    if len(indices)<36:
        indices=(data.targets==labels.index(char)).nonzero().flatten()[:48]
    with torch.inference_mode():
        probs=net(data.data[indices,None].float()/255).softmax(1)[:,labels.index(char)]
    i=int(indices[probs.argmax()])
    # Include one ambiguous example, so the conditional distribution is
    # easier to inspect than it would be with only clear-cut handwriting.
    if char == '7':
        with torch.inference_mode():
            scores=net(data.data[indices,None].float()/255)
            digits=scores[:,:10].softmax(1)[:,7]
        candidates=indices[(scores.argmax(1)==7)&(digits<.96)&(digits>.75)]
        if len(candidates):
            i=int(candidates[0])
    upright=data.data[i].T.contiguous().numpy()
    samples.append(dict(label=char,index=i,bytes=base64.b64encode(upright.tobytes()).decode()))
    print(char,i)
(target/'examples.json').write_text(json.dumps(samples)+'\n')
